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
