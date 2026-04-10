# Casa Rural — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a single-property vacation rental website with booking requests, email notifications, and an admin panel — all for free using Next.js, Supabase, and Resend on Vercel.

**Architecture:** Next.js 14 App Router with Server Actions for mutations. Supabase handles PostgreSQL (reservations, prices, blocked dates), Storage (images), and Auth (admin login). Resend sends transactional emails. No payment processing — bookings are requests only.

**Tech Stack:** Next.js 14, TypeScript, Tailwind CSS, Supabase (@supabase/supabase-js + @supabase/ssr), Resend, react-day-picker, Google Fonts (Playfair Display + Inter)

---

## File Map

```
app/
  layout.tsx                  # Root layout: fonts, metadata, global styles
  page.tsx                    # Home page — all public sections
  galeria/page.tsx            # Photo gallery page
  precios/page.tsx            # Prices table page
  reservar/page.tsx           # Booking calendar + form page
  admin/
    layout.tsx                # Admin layout: auth check + sidebar
    page.tsx                  # Admin login form
    reservas/page.tsx         # List + manage reservations
    calendario/page.tsx       # Block/unblock date ranges
    precios/page.tsx          # Edit season prices
    imagenes/page.tsx         # Upload/delete/reorder images
  api/
    reservar/route.ts         # POST: save reservation + send emails

components/
  layout/
    Header.tsx                # Public nav: logo + links
    Footer.tsx                # Contact info + links
  home/
    Hero.tsx                  # Full-width hero with CTA
    SeccionCasa.tsx           # House description
    SeccionPueblo.tsx         # Village info
    SeccionActividades.tsx    # Routes/activities cards
    GaleriaResumen.tsx        # 6-photo preview grid
    PreciosResumen.tsx        # Season prices summary
  galeria/
    GaleriaGrid.tsx           # Responsive image grid
  precios/
    TablaPrecios.tsx          # Full prices table
  reservar/
    CalendarioReserva.tsx     # react-day-picker with blocked dates
    FormularioReserva.tsx     # Booking form + submit
  admin/
    AdminSidebar.tsx          # Admin nav sidebar
    ReservasTable.tsx         # Reservations list + status change
    CalendarioBloqueo.tsx     # Block date range form
    PreciosEditor.tsx         # Inline price editing
    ImagenesManager.tsx       # Image upload + grid management

lib/
  supabase/
    client.ts                 # Browser-side Supabase client
    server.ts                 # Server-side Supabase client
  emails.ts                   # Resend email sending functions
  validacion.ts               # Pure validation functions (testable)

types/index.ts                # All TypeScript interfaces
middleware.ts                 # Protect /admin/* routes
supabase/migrations/
  001_initial.sql             # All tables + RLS policies
```

---

## Task 1: Project Setup

**Files:**
- Create: `package.json` (via npx)
- Create: `tailwind.config.ts`
- Create: `.env.local`
- Create: `.env.local.example`

- [ ] **Step 1: Initialize Next.js project**

Run inside `/Users/adriancameroesteban/Documents/GitHub/Pagina web Cliente/`:
```bash
npx create-next-app@14 . --typescript --tailwind --eslint --app --src-dir=false --import-alias="@/*" --yes
```
Expected: Project files created, `npm run dev` works.

- [ ] **Step 2: Install dependencies**

```bash
npm install @supabase/supabase-js @supabase/ssr resend react-day-picker
npm install -D @types/node
```

- [ ] **Step 3: Configure Tailwind with custom colors and fonts**

Replace content of `tailwind.config.ts`:
```ts
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        crema: '#FAFAF7',
        texto: '#2C2C2C',
        verde: {
          bosque: '#2D7A4F',
          menta: '#A8D5B5',
          lima: '#6BBF59',
        },
      },
      fontFamily: {
        titulo: ['var(--font-playfair)', 'serif'],
        cuerpo: ['var(--font-inter)', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
```

- [ ] **Step 4: Create environment variables template**

Create `.env.local.example`:
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
RESEND_API_KEY=re_your_api_key
ADMIN_EMAIL=admin@tudominio.com
```

Create `.env.local` with the same keys and fill in real values from:
- Supabase: https://supabase.com → Project Settings → API
- Resend: https://resend.com → API Keys

- [ ] **Step 5: Add .env.local to .gitignore**

Verify `.gitignore` contains (add if missing):
```
.env.local
```

- [ ] **Step 6: Verify dev server starts**

```bash
npm run dev
```
Expected: `http://localhost:3000` loads Next.js default page.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: initialize Next.js project with Tailwind and dependencies"
```

---

## Task 2: Database Schema

**Files:**
- Create: `supabase/migrations/001_initial.sql`

- [ ] **Step 1: Create Supabase project**

Go to https://supabase.com → New project. Note: Project URL and anon key go in `.env.local`.

- [ ] **Step 2: Write migration SQL**

Create `supabase/migrations/001_initial.sql`:
```sql
-- Reservas
CREATE TABLE reservaciones (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre        text NOT NULL,
  email         text NOT NULL,
  telefono      text NOT NULL,
  num_personas  integer NOT NULL CHECK (num_personas > 0),
  fecha_inicio  date NOT NULL,
  fecha_fin     date NOT NULL,
  notas         text,
  estado        text NOT NULL DEFAULT 'pendiente'
                CHECK (estado IN ('pendiente', 'confirmada', 'cancelada')),
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- Fechas bloqueadas manualmente por el admin
CREATE TABLE fechas_bloqueadas (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  fecha_inicio  date NOT NULL,
  fecha_fin     date NOT NULL,
  motivo        text
);

-- Precios por temporada
CREATE TABLE precios (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  temporada     text NOT NULL,
  precio_noche  numeric NOT NULL CHECK (precio_noche >= 0),
  descripcion   text
);

-- Imágenes
CREATE TABLE imagenes (
  id     uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  url    text NOT NULL,
  titulo text,
  orden  integer NOT NULL DEFAULT 0
);

-- Storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('imagenes-casa', 'imagenes-casa', true);

-- RLS: habilitar en todas las tablas
ALTER TABLE reservaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE fechas_bloqueadas ENABLE ROW LEVEL SECURITY;
ALTER TABLE precios ENABLE ROW LEVEL SECURITY;
ALTER TABLE imagenes ENABLE ROW LEVEL SECURITY;

-- Reservaciones: cualquiera puede insertar, solo admin puede leer/actualizar
CREATE POLICY "insert_publico" ON reservaciones FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "select_admin" ON reservaciones FOR SELECT TO authenticated USING (true);
CREATE POLICY "update_admin" ON reservaciones FOR UPDATE TO authenticated USING (true);
CREATE POLICY "delete_admin" ON reservaciones FOR DELETE TO authenticated USING (true);

-- Fechas bloqueadas: lectura pública, escritura solo admin
CREATE POLICY "select_publico" ON fechas_bloqueadas FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "insert_admin" ON fechas_bloqueadas FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "delete_admin" ON fechas_bloqueadas FOR DELETE TO authenticated USING (true);

-- Precios: lectura pública, escritura solo admin
CREATE POLICY "select_publico" ON precios FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "insert_admin" ON precios FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update_admin" ON precios FOR UPDATE TO authenticated USING (true);

-- Imágenes: lectura pública, escritura solo admin
CREATE POLICY "select_publico" ON imagenes FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "insert_admin" ON imagenes FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update_admin" ON imagenes FOR UPDATE TO authenticated USING (true);
CREATE POLICY "delete_admin" ON imagenes FOR DELETE TO authenticated USING (true);

-- Storage policies
CREATE POLICY "imagenes_publicas" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'imagenes-casa');
CREATE POLICY "imagenes_upload_admin" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'imagenes-casa');
CREATE POLICY "imagenes_delete_admin" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'imagenes-casa');

-- Datos iniciales de precios
INSERT INTO precios (temporada, precio_noche, descripcion) VALUES
  ('Alta', 120, 'Julio - Agosto'),
  ('Media', 90, 'Semana Santa, Navidad, Puentes'),
  ('Baja', 70, 'Resto del año');
```

- [ ] **Step 3: Run SQL in Supabase**

Go to Supabase → SQL Editor → paste the full SQL → Run.
Expected: All tables created, no errors. Verify in Table Editor that the 4 tables exist and `precios` has 3 rows.

- [ ] **Step 4: Create admin user**

In Supabase → Authentication → Users → "Add user":
- Email: your admin email
- Password: a secure password

This is the only account that can log into `/admin`.

- [ ] **Step 5: Commit**

```bash
git add supabase/
git commit -m "feat: add Supabase schema migration and initial price data"
```

---

## Task 3: TypeScript Types + Supabase Clients

**Files:**
- Create: `types/index.ts`
- Create: `lib/supabase/client.ts`
- Create: `lib/supabase/server.ts`
- Create: `middleware.ts`

- [ ] **Step 1: Write TypeScript types**

Create `types/index.ts`:
```ts
export type EstadoReserva = 'pendiente' | 'confirmada' | 'cancelada'

export interface Reservacion {
  id: string
  nombre: string
  email: string
  telefono: string
  num_personas: number
  fecha_inicio: string  // YYYY-MM-DD
  fecha_fin: string     // YYYY-MM-DD
  notas: string | null
  estado: EstadoReserva
  created_at: string
}

export interface FechaBloqueada {
  id: string
  fecha_inicio: string
  fecha_fin: string
  motivo: string | null
}

export interface Precio {
  id: string
  temporada: string
  precio_noche: number
  descripcion: string | null
}

export interface Imagen {
  id: string
  url: string
  titulo: string | null
  orden: number
}

export interface FormularioReservaData {
  nombre: string
  email: string
  telefono: string
  num_personas: number
  fecha_inicio: string
  fecha_fin: string
  notas: string
}
```

- [ ] **Step 2: Write browser Supabase client**

Create `lib/supabase/client.ts`:
```ts
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

- [ ] **Step 3: Write server Supabase client**

Create `lib/supabase/server.ts`:
```ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {}
        },
      },
    }
  )
}
```

- [ ] **Step 4: Write auth middleware**

Create `middleware.ts` in root:
```ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  const isAdminRoute = request.nextUrl.pathname.startsWith('/admin')
  const isLoginPage = request.nextUrl.pathname === '/admin'

  if (isAdminRoute && !isLoginPage && !user) {
    return NextResponse.redirect(new URL('/admin', request.url))
  }

  if (isLoginPage && user) {
    return NextResponse.redirect(new URL('/admin/reservas', request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: ['/admin/:path*'],
}
```

- [ ] **Step 5: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```
Expected: No errors.

- [ ] **Step 6: Commit**

```bash
git add types/ lib/ middleware.ts
git commit -m "feat: add TypeScript types, Supabase clients, and auth middleware"
```

---

## Task 4: Validation Library (with tests)

**Files:**
- Create: `lib/validacion.ts`
- Create: `lib/__tests__/validacion.test.ts`

- [ ] **Step 1: Install Jest**

```bash
npm install -D jest @types/jest ts-jest
```

Create `jest.config.ts`:
```ts
import type { Config } from 'jest'

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
}

export default config
```

Add to `package.json` scripts:
```json
"test": "jest"
```

- [ ] **Step 2: Write failing tests**

Create `lib/__tests__/validacion.test.ts`:
```ts
import { validarFormulario, fechasValidas } from '@/lib/validacion'

describe('validarFormulario', () => {
  const base = {
    nombre: 'Ana García',
    email: 'ana@email.com',
    telefono: '600123456',
    num_personas: 2,
    fecha_inicio: '2026-07-01',
    fecha_fin: '2026-07-07',
    notas: '',
  }

  it('returns null for valid data', () => {
    expect(validarFormulario(base)).toBeNull()
  })

  it('returns error for missing nombre', () => {
    expect(validarFormulario({ ...base, nombre: '' })).toMatch(/nombre/)
  })

  it('returns error for invalid email', () => {
    expect(validarFormulario({ ...base, email: 'noesvalido' })).toMatch(/email/)
  })

  it('returns error for missing telefono', () => {
    expect(validarFormulario({ ...base, telefono: '' })).toMatch(/teléfono/)
  })

  it('returns error for zero personas', () => {
    expect(validarFormulario({ ...base, num_personas: 0 })).toMatch(/personas/)
  })
})

describe('fechasValidas', () => {
  it('returns true when start is before end', () => {
    expect(fechasValidas('2026-07-01', '2026-07-07')).toBe(true)
  })

  it('returns false when start equals end', () => {
    expect(fechasValidas('2026-07-01', '2026-07-01')).toBe(false)
  })

  it('returns false when start is after end', () => {
    expect(fechasValidas('2026-07-07', '2026-07-01')).toBe(false)
  })

  it('returns false when start is in the past', () => {
    expect(fechasValidas('2020-01-01', '2020-01-07')).toBe(false)
  })
})
```

- [ ] **Step 3: Run tests and verify they fail**

```bash
npm test
```
Expected: FAIL — `validarFormulario` and `fechasValidas` not found.

- [ ] **Step 4: Implement validation functions**

Create `lib/validacion.ts`:
```ts
import type { FormularioReservaData } from '@/types'

export function validarFormulario(data: FormularioReservaData): string | null {
  if (!data.nombre.trim()) return 'El nombre es obligatorio'
  if (!data.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return 'El email no es válido'
  }
  if (!data.telefono.trim()) return 'El teléfono es obligatorio'
  if (!data.num_personas || data.num_personas < 1) {
    return 'El número de personas debe ser al menos 1'
  }
  if (!fechasValidas(data.fecha_inicio, data.fecha_fin)) {
    return 'Las fechas seleccionadas no son válidas'
  }
  return null
}

export function fechasValidas(inicio: string, fin: string): boolean {
  const hoy = new Date()
  hoy.setHours(0, 0, 0, 0)
  const fechaInicio = new Date(inicio)
  const fechaFin = new Date(fin)
  return fechaInicio >= hoy && fechaFin > fechaInicio
}
```

- [ ] **Step 5: Run tests and verify they pass**

```bash
npm test
```
Expected: PASS — 9 tests passing.

- [ ] **Step 6: Commit**

```bash
git add lib/validacion.ts lib/__tests__/ jest.config.ts package.json
git commit -m "feat: add form validation with passing tests"
```

---

## Task 5: Root Layout + Design System

**Files:**
- Modify: `app/layout.tsx`
- Modify: `app/globals.css`
- Create: `components/layout/Header.tsx`
- Create: `components/layout/Footer.tsx`

- [ ] **Step 1: Update root layout with fonts and metadata**

Replace `app/layout.tsx`:
```tsx
import type { Metadata } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import './globals.css'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' })

export const metadata: Metadata = {
  title: 'Casa Rural | Alojamiento Rural',
  description: 'Alquila nuestra casa rural. Disfruta de la naturaleza, rutas y tranquilidad.',
  openGraph: {
    type: 'website',
    locale: 'es_ES',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={`${inter.variable} ${playfair.variable} font-cuerpo bg-crema text-texto`}>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  )
}
```

- [ ] **Step 2: Update global CSS**

Replace `app/globals.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  h1, h2, h3 {
    font-family: var(--font-playfair), serif;
  }
}

@layer components {
  .btn-primario {
    @apply bg-verde-bosque text-white px-6 py-3 rounded-lg font-semibold hover:bg-verde-lima transition-colors duration-200;
  }
  .btn-secundario {
    @apply border-2 border-verde-bosque text-verde-bosque px-6 py-3 rounded-lg font-semibold hover:bg-verde-menta transition-colors duration-200;
  }
}
```

- [ ] **Step 3: Create Header**

Create `components/layout/Header.tsx`:
```tsx
'use client'
import Link from 'next/link'
import { useState } from 'react'

const links = [
  { href: '/', label: 'Inicio' },
  { href: '/galeria', label: 'Galería' },
  { href: '/precios', label: 'Precios' },
  { href: '/reservar', label: 'Reservar' },
]

export default function Header() {
  const [open, setOpen] = useState(false)

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="font-titulo text-2xl text-verde-bosque font-bold">
          Casa Rural
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex gap-8">
          {links.map(l => (
            <Link key={l.href} href={l.href}
              className="text-texto hover:text-verde-bosque transition-colors font-medium">
              {l.label}
            </Link>
          ))}
          <Link href="/reservar" className="btn-primario py-2 px-4 text-sm">
            Reservar ahora
          </Link>
        </nav>

        {/* Mobile hamburger */}
        <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Menú">
          <div className="space-y-1">
            <span className="block w-6 h-0.5 bg-texto"></span>
            <span className="block w-6 h-0.5 bg-texto"></span>
            <span className="block w-6 h-0.5 bg-texto"></span>
          </div>
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-white px-4 pb-4 flex flex-col gap-4">
          {links.map(l => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)}
              className="text-texto hover:text-verde-bosque font-medium py-1">
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  )
}
```

- [ ] **Step 4: Create Footer**

Create `components/layout/Footer.tsx`:
```tsx
import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-verde-bosque text-white mt-20">
      <div className="max-w-6xl mx-auto px-4 py-12 grid md:grid-cols-3 gap-8">
        <div>
          <h3 className="font-titulo text-xl mb-3">Casa Rural</h3>
          <p className="text-verde-menta text-sm">
            Tu hogar en plena naturaleza. Descansa, respira y disfruta.
          </p>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Navegación</h4>
          <ul className="space-y-2 text-sm text-verde-menta">
            <li><Link href="/" className="hover:text-white transition-colors">Inicio</Link></li>
            <li><Link href="/galeria" className="hover:text-white transition-colors">Galería</Link></li>
            <li><Link href="/precios" className="hover:text-white transition-colors">Precios</Link></li>
            <li><Link href="/reservar" className="hover:text-white transition-colors">Reservar</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Contacto</h4>
          <p className="text-sm text-verde-menta">
            Para cualquier consulta, escríbenos y te responderemos lo antes posible.
          </p>
        </div>
      </div>
      <div className="border-t border-verde-menta/30 text-center py-4 text-sm text-verde-menta">
        © {new Date().getFullYear()} Casa Rural. Todos los derechos reservados.
      </div>
    </footer>
  )
}
```

- [ ] **Step 5: Verify dev server renders layout**

```bash
npm run dev
```
Open `http://localhost:3000`. Expected: header with links + footer visible.

- [ ] **Step 6: Commit**

```bash
git add app/layout.tsx app/globals.css components/layout/
git commit -m "feat: add root layout, design system, header, and footer"
```

---

## Task 6: Home Page

**Files:**
- Modify: `app/page.tsx`
- Create: `components/home/Hero.tsx`
- Create: `components/home/SeccionCasa.tsx`
- Create: `components/home/SeccionPueblo.tsx`
- Create: `components/home/SeccionActividades.tsx`
- Create: `components/home/GaleriaResumen.tsx`
- Create: `components/home/PreciosResumen.tsx`

- [ ] **Step 1: Create Hero component**

Create `components/home/Hero.tsx`:
```tsx
import Link from 'next/link'

export default function Hero() {
  return (
    <section className="relative h-[90vh] min-h-[500px] flex items-center justify-center overflow-hidden">
      {/* Placeholder gradient until real photo is uploaded */}
      <div className="absolute inset-0 bg-gradient-to-br from-verde-bosque via-verde-menta to-verde-lima opacity-80" />
      <div className="relative z-10 text-center text-white px-4 max-w-3xl mx-auto">
        <h1 className="font-titulo text-5xl md:text-7xl font-bold mb-6 drop-shadow-lg">
          Casa Rural
        </h1>
        <p className="text-xl md:text-2xl mb-8 text-verde-menta font-light">
          Desconecta del ruido. Conecta con la naturaleza.
        </p>
        <Link href="/reservar" className="btn-primario text-lg px-8 py-4 inline-block shadow-lg">
          Reservar ahora
        </Link>
      </div>
    </section>
  )
}
```

- [ ] **Step 2: Create SeccionCasa**

Create `components/home/SeccionCasa.tsx`:
```tsx
export default function SeccionCasa() {
  return (
    <section className="max-w-6xl mx-auto px-4 py-20">
      <div className="grid md:grid-cols-2 gap-12 items-center">
        <div>
          <h2 className="font-titulo text-4xl text-verde-bosque mb-6">La Casa</h2>
          <p className="text-lg text-texto leading-relaxed mb-4">
            Una auténtica casa rural restaurada con mimo, donde cada rincón invita al descanso.
            Capacidad para hasta 8 personas, con todas las comodidades modernas sin perder el
            encanto tradicional.
          </p>
          <ul className="space-y-2 text-texto">
            {['4 habitaciones', 'Jardín privado', 'Barbacoa', 'Wi-Fi incluido', 'Chimenea'].map(item => (
              <li key={item} className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-verde-lima flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-verde-menta/30 rounded-2xl h-80 flex items-center justify-center text-verde-bosque text-lg font-titulo">
          Foto de la casa
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 3: Create SeccionPueblo**

Create `components/home/SeccionPueblo.tsx`:
```tsx
export default function SeccionPueblo() {
  return (
    <section className="bg-verde-menta/20 py-20">
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="font-titulo text-4xl text-verde-bosque mb-6 text-center">El Pueblo</h2>
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-lg text-texto leading-relaxed mb-6">
            Situada en el corazón de la sierra, a tan solo 90 km de Madrid. Un pueblo con
            encanto medieval, mercado local los domingos y gastronomía de temporada que
            enamorará a los más exigentes.
          </p>
          <p className="text-texto">
            📍 A 5 min del centro del pueblo · 20 min del parque natural · 45 min de la estación de esquí
          </p>
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 4: Create SeccionActividades**

Create `components/home/SeccionActividades.tsx`:
```tsx
const actividades = [
  { emoji: '🥾', titulo: 'Senderismo', desc: 'Rutas para todos los niveles. Desde paseos familiares hasta ascensos de montaña.' },
  { emoji: '🚵', titulo: 'Ciclismo de montaña', desc: 'Circuitos señalizados entre bosques de pinos y robles centenarios.' },
  { emoji: '🎣', titulo: 'Pesca fluvial', desc: 'El río Tormes, a 10 minutos, ofrece pesca de truchas en temporada.' },
  { emoji: '🦅', titulo: 'Observación de aves', desc: 'La zona es paraíso para birdwatchers con más de 80 especies catalogadas.' },
  { emoji: '🏊', titulo: 'Piscina natural', desc: 'Pozas de agua cristalina a 15 minutos, perfectas para el verano.' },
  { emoji: '⛷️', titulo: 'Esquí', desc: 'Estación de esquí a 45 minutos, con forfaits para todos los niveles.' },
]

export default function SeccionActividades() {
  return (
    <section className="max-w-6xl mx-auto px-4 py-20">
      <h2 className="font-titulo text-4xl text-verde-bosque mb-12 text-center">Qué hacer</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {actividades.map(a => (
          <div key={a.titulo} className="bg-white rounded-2xl p-6 shadow-sm border border-verde-menta/30 hover:shadow-md transition-shadow">
            <span className="text-4xl mb-4 block">{a.emoji}</span>
            <h3 className="font-titulo text-xl text-verde-bosque mb-2">{a.titulo}</h3>
            <p className="text-texto text-sm leading-relaxed">{a.desc}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
```

- [ ] **Step 5: Create GaleriaResumen**

Create `components/home/GaleriaResumen.tsx`:
```tsx
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import type { Imagen } from '@/types'

export default async function GaleriaResumen() {
  const supabase = await createClient()
  const { data: imagenes } = await supabase
    .from('imagenes')
    .select('*')
    .order('orden')
    .limit(6)

  return (
    <section className="bg-verde-menta/20 py-20">
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="font-titulo text-4xl text-verde-bosque mb-12 text-center">Galería</h2>
        {imagenes && imagenes.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
            {(imagenes as Imagen[]).map(img => (
              <div key={img.id} className="aspect-square rounded-xl overflow-hidden bg-verde-menta/30">
                <img src={img.url} alt={img.titulo || 'Casa rural'} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="aspect-square rounded-xl bg-verde-menta/30 flex items-center justify-center text-verde-bosque text-sm">
                Foto {i + 1}
              </div>
            ))}
          </div>
        )}
        <div className="text-center">
          <Link href="/galeria" className="btn-secundario">Ver galería completa</Link>
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 6: Create PreciosResumen**

Create `components/home/PreciosResumen.tsx`:
```tsx
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import type { Precio } from '@/types'

export default async function PreciosResumen() {
  const supabase = await createClient()
  const { data: precios } = await supabase.from('precios').select('*')

  return (
    <section className="max-w-6xl mx-auto px-4 py-20">
      <h2 className="font-titulo text-4xl text-verde-bosque mb-4 text-center">Precios</h2>
      <p className="text-center text-texto mb-12">Precios orientativos por noche. La reserva se confirma directamente con el propietario.</p>
      <div className="grid sm:grid-cols-3 gap-6 mb-8">
        {(precios as Precio[] || []).map(p => (
          <div key={p.id} className="bg-white rounded-2xl p-8 text-center shadow-sm border border-verde-menta/30">
            <h3 className="font-titulo text-xl text-verde-bosque mb-2">Temporada {p.temporada}</h3>
            <p className="text-4xl font-bold text-verde-lima mb-2">{p.precio_noche}€</p>
            <p className="text-sm text-gray-500">por noche</p>
            {p.descripcion && <p className="text-sm text-texto mt-3">{p.descripcion}</p>}
          </div>
        ))}
      </div>
      <div className="text-center">
        <Link href="/reservar" className="btn-primario">Solicitar reserva</Link>
      </div>
    </section>
  )
}
```

- [ ] **Step 7: Assemble home page**

Replace `app/page.tsx`:
```tsx
import Hero from '@/components/home/Hero'
import SeccionCasa from '@/components/home/SeccionCasa'
import SeccionPueblo from '@/components/home/SeccionPueblo'
import SeccionActividades from '@/components/home/SeccionActividades'
import GaleriaResumen from '@/components/home/GaleriaResumen'
import PreciosResumen from '@/components/home/PreciosResumen'
import Link from 'next/link'

export default function HomePage() {
  return (
    <>
      <Hero />
      <SeccionCasa />
      <SeccionPueblo />
      <SeccionActividades />
      <GaleriaResumen />
      <PreciosResumen />
      <section className="bg-verde-bosque text-white py-20 text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="font-titulo text-4xl mb-6">¿Listo para reservar?</h2>
          <p className="text-verde-menta text-lg mb-8">Comprueba disponibilidad y envía tu solicitud. Te contactaremos en menos de 24h.</p>
          <Link href="/reservar" className="bg-white text-verde-bosque px-8 py-4 rounded-lg font-semibold text-lg hover:bg-verde-menta transition-colors inline-block">
            Reservar ahora
          </Link>
        </div>
      </section>
    </>
  )
}
```

- [ ] **Step 8: Verify home page renders**

```bash
npm run dev
```
Open `http://localhost:3000`. Expected: full home page with all sections visible.

- [ ] **Step 9: Commit**

```bash
git add app/page.tsx components/home/
git commit -m "feat: add home page with all sections"
```

---

## Task 7: Gallery Page

**Files:**
- Create: `app/galeria/page.tsx`
- Create: `components/galeria/GaleriaGrid.tsx`

- [ ] **Step 1: Create GaleriaGrid component**

Create `components/galeria/GaleriaGrid.tsx`:
```tsx
import type { Imagen } from '@/types'

export default function GaleriaGrid({ imagenes }: { imagenes: Imagen[] }) {
  if (imagenes.length === 0) {
    return (
      <p className="text-center text-gray-500 py-20">
        Pronto añadiremos fotos de la casa.
      </p>
    )
  }

  return (
    <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
      {imagenes.map(img => (
        <div key={img.id} className="break-inside-avoid rounded-xl overflow-hidden">
          <img
            src={img.url}
            alt={img.titulo || 'Casa rural'}
            className="w-full object-cover hover:opacity-95 transition-opacity"
          />
          {img.titulo && (
            <p className="text-sm text-gray-600 mt-1 px-1">{img.titulo}</p>
          )}
        </div>
      ))}
    </div>
  )
}
```

- [ ] **Step 2: Create gallery page**

Create `app/galeria/page.tsx`:
```tsx
import { createClient } from '@/lib/supabase/server'
import GaleriaGrid from '@/components/galeria/GaleriaGrid'
import type { Imagen } from '@/types'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Galería | Casa Rural',
  description: 'Fotos de nuestra casa rural. Habitaciones, jardín, entorno natural.',
}

export default async function GaleriaPage() {
  const supabase = await createClient()
  const { data } = await supabase.from('imagenes').select('*').order('orden')
  const imagenes = (data as Imagen[]) || []

  return (
    <div className="max-w-6xl mx-auto px-4 py-16">
      <h1 className="font-titulo text-5xl text-verde-bosque mb-4 text-center">Galería</h1>
      <p className="text-center text-texto mb-12">Descubre cada rincón de nuestra casa rural</p>
      <GaleriaGrid imagenes={imagenes} />
    </div>
  )
}
```

- [ ] **Step 3: Verify gallery page**

Open `http://localhost:3000/galeria`. Expected: page loads with placeholder or real images.

- [ ] **Step 4: Commit**

```bash
git add app/galeria/ components/galeria/
git commit -m "feat: add gallery page"
```

---

## Task 8: Prices Page

**Files:**
- Create: `app/precios/page.tsx`
- Create: `components/precios/TablaPrecios.tsx`

- [ ] **Step 1: Create TablaPrecios**

Create `components/precios/TablaPrecios.tsx`:
```tsx
import type { Precio } from '@/types'

const colores: Record<string, string> = {
  Alta: 'border-t-4 border-t-verde-lima',
  Media: 'border-t-4 border-t-verde-bosque',
  Baja: 'border-t-4 border-t-verde-menta',
}

export default function TablaPrecios({ precios }: { precios: Precio[] }) {
  return (
    <div className="grid sm:grid-cols-3 gap-8">
      {precios.map(p => (
        <div key={p.id} className={`bg-white rounded-2xl p-8 shadow-sm ${colores[p.temporada] || ''}`}>
          <h3 className="font-titulo text-2xl text-verde-bosque mb-1">Temporada {p.temporada}</h3>
          {p.descripcion && <p className="text-sm text-gray-500 mb-6">{p.descripcion}</p>}
          <p className="text-5xl font-bold text-verde-lima mb-1">{p.precio_noche}€</p>
          <p className="text-gray-500 text-sm">por noche</p>
        </div>
      ))}
    </div>
  )
}
```

- [ ] **Step 2: Create prices page**

Create `app/precios/page.tsx`:
```tsx
import { createClient } from '@/lib/supabase/server'
import TablaPrecios from '@/components/precios/TablaPrecios'
import Link from 'next/link'
import type { Precio } from '@/types'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Precios | Casa Rural',
  description: 'Consulta los precios por temporada de nuestra casa rural.',
}

export default async function PreciosPage() {
  const supabase = await createClient()
  const { data } = await supabase.from('precios').select('*')
  const precios = (data as Precio[]) || []

  return (
    <div className="max-w-5xl mx-auto px-4 py-16">
      <h1 className="font-titulo text-5xl text-verde-bosque mb-4 text-center">Precios</h1>
      <p className="text-center text-texto mb-4 max-w-xl mx-auto">
        Los precios son orientativos por noche. La reserva se confirma directamente con el propietario.
        No se realiza ningún pago online.
      </p>
      <div className="bg-verde-menta/30 rounded-xl p-4 text-center text-verde-bosque text-sm mb-12">
        ℹ️ El pago se gestiona directamente con el propietario una vez confirmada la reserva.
      </div>
      <TablaPrecios precios={precios} />
      <div className="text-center mt-12">
        <Link href="/reservar" className="btn-primario">Solicitar reserva</Link>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Verify prices page**

Open `http://localhost:3000/precios`. Expected: 3 price cards (Alta, Media, Baja) with correct values.

- [ ] **Step 4: Commit**

```bash
git add app/precios/ components/precios/
git commit -m "feat: add prices page"
```

---

## Task 9: Booking Calendar

**Files:**
- Create: `components/reservar/CalendarioReserva.tsx`

- [ ] **Step 1: Add react-day-picker CSS import**

In `app/layout.tsx`, add at the top:
```tsx
import 'react-day-picker/dist/style.css'
```

- [ ] **Step 2: Create CalendarioReserva**

Create `components/reservar/CalendarioReserva.tsx`:
```tsx
'use client'
import { DayPicker, DateRange } from 'react-day-picker'
import { es } from 'date-fns/locale'
import type { FechaBloqueada } from '@/types'

interface Props {
  fechasBloqueadas: FechaBloqueada[]
  selected: DateRange | undefined
  onSelect: (range: DateRange | undefined) => void
}

function rangesToDisabled(fechas: FechaBloqueada[]): { from: Date; to: Date }[] {
  return fechas.map(f => ({
    from: new Date(f.fecha_inicio + 'T00:00:00'),
    to: new Date(f.fecha_fin + 'T00:00:00'),
  }))
}

export default function CalendarioReserva({ fechasBloqueadas, selected, onSelect }: Props) {
  const disabled = [
    { before: new Date() },
    ...rangesToDisabled(fechasBloqueadas),
  ]

  return (
    <div className="flex justify-center">
      <DayPicker
        mode="range"
        selected={selected}
        onSelect={onSelect}
        disabled={disabled}
        locale={es}
        numberOfMonths={2}
        classNames={{
          selected: 'bg-verde-bosque text-white rounded',
          range_middle: 'bg-verde-menta text-verde-bosque',
          today: 'font-bold text-verde-lima',
          disabled: 'opacity-30 line-through',
        }}
      />
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add components/reservar/CalendarioReserva.tsx app/layout.tsx
git commit -m "feat: add interactive booking calendar with blocked dates"
```

---

## Task 10: Booking Form + Email API Route

**Files:**
- Create: `lib/emails.ts`
- Create: `app/api/reservar/route.ts`
- Create: `components/reservar/FormularioReserva.tsx`
- Create: `app/reservar/page.tsx`

- [ ] **Step 1: Create email functions**

Create `lib/emails.ts`:
```ts
import { Resend } from 'resend'
import type { FormularioReservaData } from '@/types'

const resend = new Resend(process.env.RESEND_API_KEY)
const ADMIN_EMAIL = process.env.ADMIN_EMAIL!

export async function enviarEmailVisitante(data: FormularioReservaData) {
  return resend.emails.send({
    from: 'Casa Rural <noreply@resend.dev>',
    to: data.email,
    subject: 'Hemos recibido tu solicitud de reserva — Casa Rural',
    html: `
      <div style="font-family:Inter,sans-serif;max-width:600px;margin:0 auto;background:#FAFAF7;padding:32px;border-radius:12px;">
        <h1 style="font-family:Georgia,serif;color:#2D7A4F;margin-bottom:8px;">Casa Rural</h1>
        <h2 style="color:#2C2C2C;font-weight:normal;margin-bottom:24px;">Solicitud recibida correctamente</h2>
        <p>Hola <strong>${data.nombre}</strong>,</p>
        <p>Hemos recibido tu solicitud de reserva para las fechas <strong>${data.fecha_inicio}</strong> — <strong>${data.fecha_fin}</strong> (${data.num_personas} persona/s).</p>
        <p>El propietario revisará tu solicitud y se pondrá en contacto contigo en breve.</p>
        <div style="background:#A8D5B5;border-radius:8px;padding:16px;margin:24px 0;color:#2D7A4F;">
          <strong>Resumen de tu solicitud:</strong><br/>
          📅 Entrada: ${data.fecha_inicio}<br/>
          📅 Salida: ${data.fecha_fin}<br/>
          👥 Personas: ${data.num_personas}<br/>
          ${data.notas ? `📝 Notas: ${data.notas}` : ''}
        </div>
        <p style="color:#666;font-size:14px;">Si tienes alguna duda, responde a este correo.</p>
      </div>
    `,
  })
}

export async function enviarEmailAdmin(data: FormularioReservaData) {
  return resend.emails.send({
    from: 'Casa Rural <noreply@resend.dev>',
    to: ADMIN_EMAIL,
    subject: `Nueva solicitud de reserva — ${data.nombre} (${data.fecha_inicio} al ${data.fecha_fin})`,
    html: `
      <div style="font-family:Inter,sans-serif;max-width:600px;margin:0 auto;background:#FAFAF7;padding:32px;border-radius:12px;">
        <h1 style="font-family:Georgia,serif;color:#2D7A4F;">Nueva solicitud de reserva</h1>
        <table style="width:100%;border-collapse:collapse;margin-top:16px;">
          <tr><td style="padding:8px 0;color:#666;width:120px;">Nombre</td><td><strong>${data.nombre}</strong></td></tr>
          <tr><td style="padding:8px 0;color:#666;">Email</td><td><a href="mailto:${data.email}">${data.email}</a></td></tr>
          <tr><td style="padding:8px 0;color:#666;">Teléfono</td><td><a href="tel:${data.telefono}">${data.telefono}</a></td></tr>
          <tr><td style="padding:8px 0;color:#666;">Entrada</td><td>${data.fecha_inicio}</td></tr>
          <tr><td style="padding:8px 0;color:#666;">Salida</td><td>${data.fecha_fin}</td></tr>
          <tr><td style="padding:8px 0;color:#666;">Personas</td><td>${data.num_personas}</td></tr>
          <tr><td style="padding:8px 0;color:#666;">Notas</td><td>${data.notas || '—'}</td></tr>
        </table>
        <a href="${process.env.NEXT_PUBLIC_SITE_URL || ''}/admin/reservas"
           style="display:inline-block;margin-top:24px;background:#2D7A4F;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;">
          Ver en el panel admin
        </a>
      </div>
    `,
  })
}
```

- [ ] **Step 2: Create API route**

Create `app/api/reservar/route.ts`:
```ts
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { validarFormulario } from '@/lib/validacion'
import { enviarEmailVisitante, enviarEmailAdmin } from '@/lib/emails'
import type { FormularioReservaData } from '@/types'

// Use service role key to bypass RLS for server-side insert
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(request: NextRequest) {
  let data: FormularioReservaData

  try {
    data = await request.json()
  } catch {
    return NextResponse.json({ error: 'Formato de datos inválido' }, { status: 400 })
  }

  const error = validarFormulario(data)
  if (error) {
    return NextResponse.json({ error }, { status: 400 })
  }

  const { error: dbError } = await supabase.from('reservaciones').insert({
    nombre: data.nombre.trim(),
    email: data.email.trim(),
    telefono: data.telefono.trim(),
    num_personas: data.num_personas,
    fecha_inicio: data.fecha_inicio,
    fecha_fin: data.fecha_fin,
    notas: data.notas?.trim() || null,
    estado: 'pendiente',
  })

  if (dbError) {
    console.error('DB error:', dbError)
    return NextResponse.json({ error: 'Error al guardar la reserva' }, { status: 500 })
  }

  await Promise.all([
    enviarEmailVisitante(data),
    enviarEmailAdmin(data),
  ])

  return NextResponse.json({ ok: true })
}
```

- [ ] **Step 3: Create FormularioReserva**

Create `components/reservar/FormularioReserva.tsx`:
```tsx
'use client'
import { useState } from 'react'
import { DateRange } from 'react-day-picker'
import CalendarioReserva from './CalendarioReserva'
import type { FechaBloqueada } from '@/types'

interface Props {
  fechasBloqueadas: FechaBloqueada[]
}

function formatDate(d: Date): string {
  return d.toISOString().split('T')[0]
}

export default function FormularioReserva({ fechasBloqueadas }: Props) {
  const [range, setRange] = useState<DateRange | undefined>()
  const [form, setForm] = useState({ nombre: '', email: '', telefono: '', num_personas: 1, notas: '' })
  const [enviando, setEnviando] = useState(false)
  const [exito, setExito] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!range?.from || !range?.to) {
      setErrorMsg('Por favor selecciona las fechas de entrada y salida en el calendario.')
      return
    }
    setErrorMsg('')
    setEnviando(true)

    const res = await fetch('/api/reservar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        fecha_inicio: formatDate(range.from),
        fecha_fin: formatDate(range.to),
      }),
    })

    const json = await res.json()
    setEnviando(false)

    if (res.ok) {
      setExito(true)
    } else {
      setErrorMsg(json.error || 'Ha ocurrido un error. Inténtalo de nuevo.')
    }
  }

  if (exito) {
    return (
      <div className="text-center py-16 bg-verde-menta/20 rounded-2xl">
        <div className="text-6xl mb-4">✅</div>
        <h2 className="font-titulo text-3xl text-verde-bosque mb-4">¡Solicitud enviada!</h2>
        <p className="text-texto max-w-md mx-auto">
          Hemos recibido tu solicitud. Recibirás un email de confirmación y el propietario se pondrá en contacto contigo en breve.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div>
        <h2 className="font-titulo text-2xl text-verde-bosque mb-6">1. Selecciona las fechas</h2>
        <CalendarioReserva fechasBloqueadas={fechasBloqueadas} selected={range} onSelect={setRange} />
        {range?.from && range?.to && (
          <p className="text-center text-verde-bosque mt-4 font-medium">
            {formatDate(range.from)} → {formatDate(range.to)}
          </p>
        )}
      </div>

      <div>
        <h2 className="font-titulo text-2xl text-verde-bosque mb-6">2. Tus datos</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {[
            { name: 'nombre', label: 'Nombre completo', type: 'text', required: true },
            { name: 'email', label: 'Email', type: 'email', required: true },
            { name: 'telefono', label: 'Teléfono', type: 'tel', required: true },
            { name: 'num_personas', label: 'Número de personas', type: 'number', required: true },
          ].map(field => (
            <div key={field.name}>
              <label className="block text-sm font-medium text-texto mb-1">{field.label}</label>
              <input
                type={field.type}
                required={field.required}
                min={field.name === 'num_personas' ? 1 : undefined}
                max={field.name === 'num_personas' ? 20 : undefined}
                value={(form as any)[field.name]}
                onChange={e => setForm(f => ({ ...f, [field.name]: field.type === 'number' ? +e.target.value : e.target.value }))}
                className="w-full border border-verde-menta rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-verde-bosque bg-white"
              />
            </div>
          ))}
        </div>
        <div className="mt-4">
          <label className="block text-sm font-medium text-texto mb-1">Notas adicionales (opcional)</label>
          <textarea
            rows={3}
            value={form.notas}
            onChange={e => setForm(f => ({ ...f, notas: e.target.value }))}
            className="w-full border border-verde-menta rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-verde-bosque bg-white"
            placeholder="Alergias, necesidades especiales, mascotas..."
          />
        </div>
      </div>

      {errorMsg && (
        <p className="text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">{errorMsg}</p>
      )}

      <button type="submit" disabled={enviando} className="btn-primario w-full py-4 text-lg disabled:opacity-50">
        {enviando ? 'Enviando solicitud...' : 'Enviar solicitud de reserva'}
      </button>

      <p className="text-sm text-gray-500 text-center">
        No se realiza ningún pago online. El propietario contactará contigo para confirmar y gestionar el pago.
      </p>
    </form>
  )
}
```

- [ ] **Step 4: Create booking page**

Create `app/reservar/page.tsx`:
```tsx
import { createClient } from '@/lib/supabase/server'
import FormularioReserva from '@/components/reservar/FormularioReserva'
import type { FechaBloqueada, Reservacion } from '@/types'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Reservar | Casa Rural',
  description: 'Solicita tu reserva en nuestra casa rural. Sin pagos online.',
}

export default async function ReservarPage() {
  const supabase = await createClient()

  const [{ data: bloqueadas }, { data: reservadas }] = await Promise.all([
    supabase.from('fechas_bloqueadas').select('*'),
    supabase.from('reservaciones').select('id,fecha_inicio,fecha_fin').eq('estado', 'confirmada'),
  ])

  // Convert confirmed reservations to FechaBloqueada shape for the calendar
  const reservasComoBloqueos: FechaBloqueada[] = (reservadas as Reservacion[] || []).map(r => ({
    id: r.id,
    fecha_inicio: r.fecha_inicio,
    fecha_fin: r.fecha_fin,
    motivo: null,
  }))

  const todasBloqueadas = [...(bloqueadas as FechaBloqueada[] || []), ...reservasComoBloqueos]

  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <h1 className="font-titulo text-5xl text-verde-bosque mb-4 text-center">Reservar</h1>
      <p className="text-center text-texto mb-12 max-w-xl mx-auto">
        Rellena el formulario y te contactaremos en menos de 24 horas para confirmar tu estancia.
      </p>
      <FormularioReserva fechasBloqueadas={todasBloqueadas} />
    </div>
  )
}
```

- [ ] **Step 5: Verify booking flow end-to-end**

```bash
npm run dev
```
1. Open `http://localhost:3000/reservar`
2. Select available dates
3. Fill in form with real email
4. Submit
Expected: Success message + email received at visitor email and admin email.

- [ ] **Step 6: Commit**

```bash
git add lib/emails.ts app/api/ components/reservar/ app/reservar/
git commit -m "feat: add booking form, calendar, API route, and email notifications"
```

---

## Task 11: Admin Login

**Files:**
- Create: `app/admin/page.tsx`
- Create: `app/admin/layout.tsx`

- [ ] **Step 1: Create admin login page**

Create `app/admin/page.tsx`:
```tsx
'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function AdminLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    setLoading(false)
    if (error) {
      setError('Email o contraseña incorrectos')
    } else {
      router.push('/admin/reservas')
    }
  }

  return (
    <div className="min-h-screen bg-crema flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl p-8 shadow-md w-full max-w-sm">
        <h1 className="font-titulo text-3xl text-verde-bosque mb-2 text-center">Admin</h1>
        <p className="text-center text-gray-500 text-sm mb-8">Panel de administración — Casa Rural</p>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-texto mb-1">Email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
              className="w-full border border-verde-menta rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-verde-bosque" />
          </div>
          <div>
            <label className="block text-sm font-medium text-texto mb-1">Contraseña</label>
            <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
              className="w-full border border-verde-menta rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-verde-bosque" />
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button type="submit" disabled={loading}
            className="btn-primario w-full py-3 disabled:opacity-50">
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create admin layout with sidebar**

Create `components/admin/AdminSidebar.tsx`:
```tsx
'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const navItems = [
  { href: '/admin/reservas', label: 'Reservas', emoji: '📋' },
  { href: '/admin/calendario', label: 'Calendario', emoji: '📅' },
  { href: '/admin/precios', label: 'Precios', emoji: '💶' },
  { href: '/admin/imagenes', label: 'Imágenes', emoji: '🖼️' },
]

export default function AdminSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/admin')
  }

  return (
    <aside className="w-56 min-h-screen bg-verde-bosque text-white flex flex-col">
      <div className="p-6 border-b border-verde-menta/30">
        <p className="font-titulo text-lg">Casa Rural</p>
        <p className="text-verde-menta text-xs">Panel admin</p>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(item => (
          <Link key={item.href} href={item.href}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              pathname === item.href ? 'bg-verde-lima text-white' : 'text-verde-menta hover:bg-verde-menta/20 hover:text-white'
            }`}>
            <span>{item.emoji}</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t border-verde-menta/30">
        <button onClick={handleLogout}
          className="w-full text-left text-verde-menta hover:text-white text-sm px-4 py-2">
          Cerrar sesión →
        </button>
      </div>
    </aside>
  )
}
```

Create `app/admin/layout.tsx`:
```tsx
import AdminSidebar from '@/components/admin/AdminSidebar'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-crema">
      <AdminSidebar />
      <main className="flex-1 p-8 overflow-auto">{children}</main>
    </div>
  )
}
```

- [ ] **Step 3: Verify admin login**

Open `http://localhost:3000/admin`. Expected: login form. After login with the admin user created in Task 2, should redirect to `/admin/reservas`.

- [ ] **Step 4: Commit**

```bash
git add app/admin/page.tsx app/admin/layout.tsx components/admin/AdminSidebar.tsx
git commit -m "feat: add admin login and sidebar layout"
```

---

## Task 12: Admin — Reservations

**Files:**
- Create: `app/admin/reservas/page.tsx`
- Create: `components/admin/ReservasTable.tsx`

- [ ] **Step 1: Create ReservasTable**

Create `components/admin/ReservasTable.tsx`:
```tsx
'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Reservacion, EstadoReserva } from '@/types'

const estadoColores: Record<EstadoReserva, string> = {
  pendiente: 'bg-yellow-100 text-yellow-800',
  confirmada: 'bg-green-100 text-green-800',
  cancelada: 'bg-red-100 text-red-800',
}

export default function ReservasTable({ reservaciones }: { reservaciones: Reservacion[] }) {
  const [items, setItems] = useState(reservaciones)
  const supabase = createClient()

  async function cambiarEstado(id: string, estado: EstadoReserva) {
    const { error } = await supabase.from('reservaciones').update({ estado }).eq('id', id)
    if (!error) {
      setItems(prev => prev.map(r => r.id === id ? { ...r, estado } : r))
    }
  }

  if (items.length === 0) {
    return <p className="text-gray-500 py-8 text-center">No hay reservas todavía.</p>
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full bg-white rounded-xl shadow-sm text-sm">
        <thead className="bg-verde-menta/30 text-verde-bosque">
          <tr>
            {['Nombre', 'Email', 'Teléfono', 'Entrada', 'Salida', 'Personas', 'Estado', 'Acciones'].map(h => (
              <th key={h} className="px-4 py-3 text-left font-semibold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {items.map(r => (
            <tr key={r.id} className="hover:bg-crema">
              <td className="px-4 py-3 font-medium">{r.nombre}</td>
              <td className="px-4 py-3">{r.email}</td>
              <td className="px-4 py-3">{r.telefono}</td>
              <td className="px-4 py-3">{r.fecha_inicio}</td>
              <td className="px-4 py-3">{r.fecha_fin}</td>
              <td className="px-4 py-3 text-center">{r.num_personas}</td>
              <td className="px-4 py-3">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${estadoColores[r.estado]}`}>
                  {r.estado}
                </span>
              </td>
              <td className="px-4 py-3">
                <div className="flex gap-2">
                  {r.estado !== 'confirmada' && (
                    <button onClick={() => cambiarEstado(r.id, 'confirmada')}
                      className="text-xs bg-verde-bosque text-white px-2 py-1 rounded hover:bg-verde-lima transition-colors">
                      Confirmar
                    </button>
                  )}
                  {r.estado !== 'cancelada' && (
                    <button onClick={() => cambiarEstado(r.id, 'cancelada')}
                      className="text-xs bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600 transition-colors">
                      Cancelar
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
```

- [ ] **Step 2: Create reservations admin page**

Create `app/admin/reservas/page.tsx`:
```tsx
import { createClient } from '@/lib/supabase/server'
import ReservasTable from '@/components/admin/ReservasTable'
import type { Reservacion } from '@/types'

export default async function AdminReservasPage() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('reservaciones')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div>
      <h1 className="font-titulo text-3xl text-verde-bosque mb-8">Reservas</h1>
      <ReservasTable reservaciones={(data as Reservacion[]) || []} />
    </div>
  )
}
```

- [ ] **Step 3: Verify reservations page**

Log in to admin and open `/admin/reservas`. Expected: table with any test reservations you made in Task 10.

- [ ] **Step 4: Commit**

```bash
git add app/admin/reservas/ components/admin/ReservasTable.tsx
git commit -m "feat: add admin reservations management"
```

---

## Task 13: Admin — Calendar (Block Dates)

**Files:**
- Create: `app/admin/calendario/page.tsx`
- Create: `components/admin/CalendarioBloqueo.tsx`

- [ ] **Step 1: Create CalendarioBloqueo**

Create `components/admin/CalendarioBloqueo.tsx`:
```tsx
'use client'
import { useState } from 'react'
import { DayPicker, DateRange } from 'react-day-picker'
import { es } from 'date-fns/locale'
import { createClient } from '@/lib/supabase/client'
import type { FechaBloqueada } from '@/types'

export default function CalendarioBloqueo({ inicial }: { inicial: FechaBloqueada[] }) {
  const [bloqueadas, setBloqueadas] = useState(inicial)
  const [range, setRange] = useState<DateRange | undefined>()
  const [motivo, setMotivo] = useState('')
  const [guardando, setGuardando] = useState(false)
  const supabase = createClient()

  async function bloquear() {
    if (!range?.from || !range?.to) return
    setGuardando(true)
    const { data, error } = await supabase.from('fechas_bloqueadas').insert({
      fecha_inicio: range.from.toISOString().split('T')[0],
      fecha_fin: range.to.toISOString().split('T')[0],
      motivo: motivo || null,
    }).select().single()

    if (!error && data) {
      setBloqueadas(prev => [...prev, data as FechaBloqueada])
      setRange(undefined)
      setMotivo('')
    }
    setGuardando(false)
  }

  async function desbloquear(id: string) {
    const { error } = await supabase.from('fechas_bloqueadas').delete().eq('id', id)
    if (!error) setBloqueadas(prev => prev.filter(f => f.id !== id))
  }

  const disabled = bloqueadas.map(f => ({
    from: new Date(f.fecha_inicio + 'T00:00:00'),
    to: new Date(f.fecha_fin + 'T00:00:00'),
  }))

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <div>
        <h2 className="font-semibold text-verde-bosque mb-4">Selecciona fechas a bloquear</h2>
        <DayPicker mode="range" selected={range} onSelect={setRange}
          disabled={disabled} locale={es} numberOfMonths={1} />
        <div className="mt-4 space-y-3">
          <input type="text" placeholder="Motivo (opcional)"
            value={motivo} onChange={e => setMotivo(e.target.value)}
            className="w-full border border-verde-menta rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-verde-bosque" />
          <button onClick={bloquear} disabled={!range?.from || !range?.to || guardando}
            className="btn-primario w-full disabled:opacity-50">
            {guardando ? 'Guardando...' : 'Bloquear fechas'}
          </button>
        </div>
      </div>

      <div>
        <h2 className="font-semibold text-verde-bosque mb-4">Fechas bloqueadas</h2>
        {bloqueadas.length === 0 ? (
          <p className="text-gray-500 text-sm">No hay fechas bloqueadas.</p>
        ) : (
          <ul className="space-y-2">
            {bloqueadas.map(f => (
              <li key={f.id} className="flex items-center justify-between bg-white rounded-lg px-4 py-3 shadow-sm">
                <div>
                  <span className="font-medium text-sm">{f.fecha_inicio} → {f.fecha_fin}</span>
                  {f.motivo && <p className="text-xs text-gray-500">{f.motivo}</p>}
                </div>
                <button onClick={() => desbloquear(f.id)}
                  className="text-red-500 hover:text-red-700 text-xs font-medium">
                  Desbloquear
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create calendar admin page**

Create `app/admin/calendario/page.tsx`:
```tsx
import { createClient } from '@/lib/supabase/server'
import CalendarioBloqueo from '@/components/admin/CalendarioBloqueo'
import type { FechaBloqueada } from '@/types'

export default async function AdminCalendarioPage() {
  const supabase = await createClient()
  const { data } = await supabase.from('fechas_bloqueadas').select('*').order('fecha_inicio')

  return (
    <div>
      <h1 className="font-titulo text-3xl text-verde-bosque mb-8">Gestión de calendario</h1>
      <CalendarioBloqueo inicial={(data as FechaBloqueada[]) || []} />
    </div>
  )
}
```

- [ ] **Step 3: Verify calendar admin**

Open `/admin/calendario`. Block a date range. Expected: range appears in blocked list and calendar shows it disabled.

- [ ] **Step 4: Commit**

```bash
git add app/admin/calendario/ components/admin/CalendarioBloqueo.tsx
git commit -m "feat: add admin calendar for blocking/unblocking dates"
```

---

## Task 14: Admin — Prices

**Files:**
- Create: `app/admin/precios/page.tsx`
- Create: `components/admin/PreciosEditor.tsx`

- [ ] **Step 1: Create PreciosEditor**

Create `components/admin/PreciosEditor.tsx`:
```tsx
'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Precio } from '@/types'

export default function PreciosEditor({ inicial }: { inicial: Precio[] }) {
  const [precios, setPrecios] = useState(inicial)
  const [guardando, setGuardando] = useState<string | null>(null)
  const supabase = createClient()

  async function guardar(p: Precio) {
    setGuardando(p.id)
    await supabase.from('precios')
      .update({ precio_noche: p.precio_noche, descripcion: p.descripcion })
      .eq('id', p.id)
    setGuardando(null)
  }

  function actualizar(id: string, campo: keyof Precio, valor: string | number) {
    setPrecios(prev => prev.map(p => p.id === id ? { ...p, [campo]: valor } : p))
  }

  return (
    <div className="space-y-4">
      {precios.map(p => (
        <div key={p.id} className="bg-white rounded-xl p-6 shadow-sm flex items-end gap-4 flex-wrap">
          <div>
            <label className="block text-sm font-medium text-texto mb-1">Temporada</label>
            <p className="font-titulo text-xl text-verde-bosque">{p.temporada}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-texto mb-1">Precio/noche (€)</label>
            <input type="number" min={0} value={p.precio_noche}
              onChange={e => actualizar(p.id, 'precio_noche', +e.target.value)}
              className="border border-verde-menta rounded-lg px-4 py-2 w-32 focus:outline-none focus:ring-2 focus:ring-verde-bosque" />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-texto mb-1">Descripción</label>
            <input type="text" value={p.descripcion || ''}
              onChange={e => actualizar(p.id, 'descripcion', e.target.value)}
              className="border border-verde-menta rounded-lg px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-verde-bosque" />
          </div>
          <button onClick={() => guardar(p)} disabled={guardando === p.id}
            className="btn-primario disabled:opacity-50">
            {guardando === p.id ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      ))}
    </div>
  )
}
```

- [ ] **Step 2: Create prices admin page**

Create `app/admin/precios/page.tsx`:
```tsx
import { createClient } from '@/lib/supabase/server'
import PreciosEditor from '@/components/admin/PreciosEditor'
import type { Precio } from '@/types'

export default async function AdminPreciosPage() {
  const supabase = await createClient()
  const { data } = await supabase.from('precios').select('*')

  return (
    <div>
      <h1 className="font-titulo text-3xl text-verde-bosque mb-8">Gestión de precios</h1>
      <PreciosEditor inicial={(data as Precio[]) || []} />
    </div>
  )
}
```

- [ ] **Step 3: Verify prices editor**

Open `/admin/precios`. Change a price and save. Open `/precios` in a new tab. Expected: updated price visible.

- [ ] **Step 4: Commit**

```bash
git add app/admin/precios/ components/admin/PreciosEditor.tsx
git commit -m "feat: add admin prices editor"
```

---

## Task 15: Admin — Images

**Files:**
- Create: `app/admin/imagenes/page.tsx`
- Create: `components/admin/ImagenesManager.tsx`

- [ ] **Step 1: Create ImagenesManager**

Create `components/admin/ImagenesManager.tsx`:
```tsx
'use client'
import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Imagen } from '@/types'

export default function ImagenesManager({ inicial }: { inicial: Imagen[] }) {
  const [imagenes, setImagenes] = useState(inicial)
  const [subiendo, setSubiendo] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()

  async function subirImagen(file: File) {
    setSubiendo(true)
    const ext = file.name.split('.').pop()
    const nombre = `${Date.now()}.${ext}`

    const { data: storageData, error: storageError } = await supabase.storage
      .from('imagenes-casa')
      .upload(nombre, file, { contentType: file.type })

    if (storageError || !storageData) {
      alert('Error al subir la imagen')
      setSubiendo(false)
      return
    }

    const { data: { publicUrl } } = supabase.storage
      .from('imagenes-casa')
      .getPublicUrl(storageData.path)

    const maxOrden = imagenes.length > 0 ? Math.max(...imagenes.map(i => i.orden)) : 0

    const { data, error } = await supabase.from('imagenes').insert({
      url: publicUrl,
      titulo: file.name.replace(/\.[^.]+$/, ''),
      orden: maxOrden + 1,
    }).select().single()

    if (!error && data) {
      setImagenes(prev => [...prev, data as Imagen])
    }
    setSubiendo(false)
  }

  async function eliminar(img: Imagen) {
    const path = img.url.split('/imagenes-casa/')[1]
    await supabase.storage.from('imagenes-casa').remove([path])
    await supabase.from('imagenes').delete().eq('id', img.id)
    setImagenes(prev => prev.filter(i => i.id !== img.id))
  }

  async function moverOrden(id: string, direccion: 'arriba' | 'abajo') {
    const idx = imagenes.findIndex(i => i.id === id)
    if ((direccion === 'arriba' && idx === 0) || (direccion === 'abajo' && idx === imagenes.length - 1)) return

    const nuevo = [...imagenes]
    const swap = direccion === 'arriba' ? idx - 1 : idx + 1;
    [nuevo[idx], nuevo[swap]] = [nuevo[swap], nuevo[idx]]

    const updates = [
      { id: nuevo[idx].id, orden: idx },
      { id: nuevo[swap].id, orden: swap },
    ]

    await Promise.all(updates.map(u => supabase.from('imagenes').update({ orden: u.orden }).eq('id', u.id)))
    setImagenes(nuevo.map((img, i) => ({ ...img, orden: i })))
  }

  return (
    <div>
      <div className="mb-6">
        <input ref={inputRef} type="file" accept="image/*" className="hidden"
          onChange={e => { if (e.target.files?.[0]) subirImagen(e.target.files[0]) }} />
        <button onClick={() => inputRef.current?.click()} disabled={subiendo}
          className="btn-primario disabled:opacity-50">
          {subiendo ? 'Subiendo...' : '+ Subir imagen'}
        </button>
      </div>

      {imagenes.length === 0 ? (
        <p className="text-gray-500 text-center py-12">No hay imágenes. Sube la primera.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {imagenes.map((img, idx) => (
            <div key={img.id} className="bg-white rounded-xl overflow-hidden shadow-sm">
              <div className="aspect-video bg-verde-menta/20 overflow-hidden">
                <img src={img.url} alt={img.titulo || ''} className="w-full h-full object-cover" />
              </div>
              <div className="p-3 space-y-2">
                <p className="text-sm font-medium text-texto truncate">{img.titulo || 'Sin título'}</p>
                <div className="flex gap-2">
                  <button onClick={() => moverOrden(img.id, 'arriba')} disabled={idx === 0}
                    className="text-xs bg-verde-menta/50 text-verde-bosque px-2 py-1 rounded disabled:opacity-30">↑</button>
                  <button onClick={() => moverOrden(img.id, 'abajo')} disabled={idx === imagenes.length - 1}
                    className="text-xs bg-verde-menta/50 text-verde-bosque px-2 py-1 rounded disabled:opacity-30">↓</button>
                  <button onClick={() => eliminar(img)}
                    className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded hover:bg-red-200 ml-auto">
                    Eliminar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Create images admin page**

Create `app/admin/imagenes/page.tsx`:
```tsx
import { createClient } from '@/lib/supabase/server'
import ImagenesManager from '@/components/admin/ImagenesManager'
import type { Imagen } from '@/types'

export default async function AdminImagenesPage() {
  const supabase = await createClient()
  const { data } = await supabase.from('imagenes').select('*').order('orden')

  return (
    <div>
      <h1 className="font-titulo text-3xl text-verde-bosque mb-8">Gestión de imágenes</h1>
      <ImagenesManager inicial={(data as Imagen[]) || []} />
    </div>
  )
}
```

- [ ] **Step 3: Verify image upload**

Open `/admin/imagenes`. Upload a photo. Expected: thumbnail appears in grid. Open `/galeria` in new tab — photo visible.

- [ ] **Step 4: Commit**

```bash
git add app/admin/imagenes/ components/admin/ImagenesManager.tsx
git commit -m "feat: add admin image manager with upload and reorder"
```

---

## Task 16: Deploy to Vercel

**Files:** None (deployment config)

- [ ] **Step 1: Add NEXT_PUBLIC_SITE_URL to env**

In `.env.local` add:
```
NEXT_PUBLIC_SITE_URL=https://tu-dominio.vercel.app
```
(Use the Vercel URL after deploying)

- [ ] **Step 2: Final build check**

```bash
npm run build
```
Expected: Build completes with no errors. Fix any TypeScript or ESLint errors before proceeding.

- [ ] **Step 3: Push to GitHub**

```bash
git push origin main
```

- [ ] **Step 4: Import project in Vercel**

1. Go to https://vercel.com → "Add New Project"
2. Import from GitHub: `Adrian-prog7/Pagina-web-Cliente`
3. Framework Preset: Next.js (auto-detected)
4. Add all environment variables from `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `RESEND_API_KEY`
   - `ADMIN_EMAIL`
   - `NEXT_PUBLIC_SITE_URL` (set to the Vercel URL shown during setup)
5. Click Deploy

Expected: Build succeeds, site live at `https://pagina-web-cliente.vercel.app` (or similar).

- [ ] **Step 5: Verify production**

1. Open the Vercel URL — home page loads
2. Go to `/reservar` — calendar + form work
3. Submit a test booking — emails received
4. Go to `/admin` — login works
5. Upload an image in admin — appears on `/galeria`

- [ ] **Step 6: Update NEXT_PUBLIC_SITE_URL with real URL**

Update in Vercel environment variables with the actual production URL, then redeploy (Vercel dashboard → Deployments → Redeploy).

---

## Summary

| Task | Deliverable |
|---|---|
| 1 | Next.js project with Tailwind and custom design system |
| 2 | Supabase schema, RLS policies, admin user |
| 3 | TypeScript types, Supabase clients, auth middleware |
| 4 | Validation library with 9 passing tests |
| 5 | Header, Footer, global layout |
| 6 | Full home page (7 sections) |
| 7 | Gallery page |
| 8 | Prices page |
| 9 | Interactive booking calendar |
| 10 | Booking form + email notifications (visitor + admin) |
| 11 | Admin login + sidebar layout |
| 12 | Admin reservations table + status management |
| 13 | Admin date blocking calendar |
| 14 | Admin price editor |
| 15 | Admin image manager with upload/delete/reorder |
| 16 | Production deployment on Vercel (free) |
