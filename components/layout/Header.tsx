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
