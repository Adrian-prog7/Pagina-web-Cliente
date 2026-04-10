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
