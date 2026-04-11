import Link from 'next/link'

export default function Hero() {
  return (
    <section className="relative h-[90vh] min-h-[500px] flex items-center justify-center overflow-hidden">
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
