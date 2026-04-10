# Diseño: Página web Casa Rural del Cliente

**Fecha:** 2026-04-10
**Stack:** Next.js + Supabase + Resend
**Hosting:** Vercel (gratuito)
**Idioma:** Español

---

## 1. Objetivo

Página web para una casa de alquiler vacacional de un único propietario. Estilo Airbnb pero simplificado: sin pagos online, solo solicitudes de reserva que se notifican por email al visitante y al administrador.

---

## 2. Arquitectura general

```
Vercel (hosting)
└── Next.js App Router
    ├── Páginas públicas (SSR/SSG → SEO optimizado)
    │   ├── / → Inicio (descripción, ubicación, pueblo, rutas/actividades)
    │   ├── /galeria → Galería de fotos de la casa
    │   ├── /precios → Tabla de precios por temporada (visual, sin pago)
    │   └── /reservar → Formulario de reserva + calendario de disponibilidad
    └── Panel admin (ruta protegida por Supabase Auth)
        ├── /admin → Login con usuario y contraseña
        ├── /admin/reservas → Ver, confirmar y cancelar solicitudes
        ├── /admin/calendario → Bloquear fechas manualmente
        ├── /admin/precios → Editar precios por temporada
        └── /admin/imagenes → Subir, eliminar y reordenar fotos

Supabase
├── PostgreSQL → reservas, fechas bloqueadas, precios
├── Storage → imágenes de la casa
└── Auth → login del administrador

Resend
├── Email al visitante → confirmación de recepción de solicitud
└── Email al admin → notificación completa de nueva solicitud
```

---

## 3. Páginas públicas

### `/` — Inicio
- Hero con foto grande de la casa + nombre + CTA "Reservar ahora"
- Sección "La casa": descripción breve del alojamiento
- Sección "El pueblo": localización, qué tiene alrededor
- Sección "Qué hacer": tarjetas de rutas y actividades de la zona
- Galería resumida (4-6 fotos) con enlace a `/galeria`
- Tabla de precios resumida con enlace a `/precios`
- CTA final hacia `/reservar`

### `/galeria`
- Grid responsivo de todas las fotos gestionadas desde el admin

### `/precios`
- Tabla visual con temporadas (Alta, Media, Baja), precio/noche y fechas orientativas
- Aviso claro: "La reserva se confirma directamente con el propietario"

### `/reservar`
- Calendario interactivo con días bloqueados (reservas confirmadas + bloqueos manuales) pintados en gris
- Formulario: nombre, email, teléfono, número de personas, notas adicionales
- Al enviar: se guarda en Supabase y se disparan los dos emails vía Resend

---

## 4. Panel de administración

Acceso en `/admin` protegido con login (Supabase Auth — email + contraseña).

| Sección | Funcionalidad |
|---|---|
| Reservas | Ver listado, cambiar estado (pendiente / confirmada / cancelada) |
| Calendario | Bloquear y desbloquear rangos de fechas |
| Precios | Editar precio por noche de cada temporada |
| Imágenes | Subir fotos a Supabase Storage, eliminar, reordenar |

---

## 5. Modelo de datos (Supabase PostgreSQL)

```sql
-- Solicitudes de reserva
reservaciones
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid()
  nombre        text NOT NULL
  email         text NOT NULL
  telefono      text NOT NULL
  num_personas  integer NOT NULL
  fecha_inicio  date NOT NULL
  fecha_fin     date NOT NULL
  notas         text
  estado        text DEFAULT 'pendiente'  -- 'pendiente' | 'confirmada' | 'cancelada'
  created_at    timestamptz DEFAULT now()

-- Fechas bloqueadas manualmente por el admin
fechas_bloqueadas
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid()
  fecha_inicio  date NOT NULL
  fecha_fin     date NOT NULL
  motivo        text

-- Precios por temporada (solo visuales)
precios
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid()
  temporada     text NOT NULL   -- 'Alta' | 'Media' | 'Baja'
  precio_noche  numeric NOT NULL
  descripcion   text            -- ej: "Julio - Agosto"

-- Imágenes de la casa
imagenes
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid()
  url           text NOT NULL   -- URL de Supabase Storage
  titulo        text
  orden         integer DEFAULT 0
```

---

## 6. Flujo de reserva

1. Visitante accede a `/reservar`
2. Calendario carga fechas bloqueadas (reservas confirmadas + bloqueos manuales) desde Supabase
3. Visitante selecciona fechas disponibles y rellena el formulario
4. Al enviar, Next.js Server Action:
   - Inserta la reserva en `reservaciones` con estado `pendiente`
   - Llama a Resend → email al visitante (confirmación de recepción)
   - Llama a Resend → email al admin (todos los datos de la solicitud)
5. Admin revisa en `/admin/reservas` y cambia el estado manualmente

---

## 7. Emails

**Al visitante:**
> "Hemos recibido tu solicitud de reserva para las fechas [inicio] - [fin]. El propietario revisará tu solicitud y se pondrá en contacto contigo en breve."

**Al admin:**
> "Nueva solicitud de reserva:
> - Nombre: [nombre]
> - Email: [email]
> - Teléfono: [teléfono]
> - Fechas: [inicio] - [fin]
> - Personas: [num_personas]
> - Notas: [notas]"

Ambos emails con diseño HTML sencillo (verde y blanco) con el nombre de la casa.

---

## 8. Diseño visual

**Paleta:**
| Uso | Color | Hex |
|---|---|---|
| Fondo principal | Blanco crema | `#FAFAF7` |
| Color primario | Verde bosque | `#2D7A4F` |
| Color secundario | Verde menta | `#A8D5B5` |
| Acento | Verde lima | `#6BBF59` |
| Texto | Gris oscuro | `#2C2C2C` |

**Tipografía (Google Fonts, gratuitas):**
- Títulos: `Playfair Display` (elegante, rural)
- Cuerpo: `Inter` (limpio, legible)

**Principios de diseño:**
- Colores claros y verdes llamativos
- Diseño responsivo (mobile-first)
- Imágenes grandes en el hero y galería
- CTAs verdes destacados

---

## 9. Stack tecnológico completo

| Tecnología | Uso | Coste |
|---|---|---|
| Next.js 14 (App Router) | Framework frontend + backend | Gratis |
| React | UI components | Gratis |
| Tailwind CSS | Estilos | Gratis |
| Supabase | PostgreSQL + Storage + Auth | Gratis (tier gratuito) |
| Resend | Envío de emails transaccionales | Gratis (100 emails/día) |
| Vercel | Hosting y despliegue | Gratis (tier gratuito) |
| react-day-picker | Calendario interactivo | Gratis |
| Google Fonts | Tipografía | Gratis |

**Coste total estimado: 0 €/mes** para el tráfico esperado.

---

## 10. Consideraciones

- Las Row Level Security (RLS) de Supabase deben configurarse para que solo el admin autenticado pueda escribir/editar datos sensibles. Las lecturas públicas (fechas bloqueadas, precios, imágenes) son abiertas.
- Resend requiere verificar el dominio del remitente para evitar spam. Si no hay dominio propio, se puede usar el dominio de prueba de Resend temporalmente.
- Si en el futuro se quiere añadir pagos, Stripe tiene integración directa con Next.js y Supabase.
