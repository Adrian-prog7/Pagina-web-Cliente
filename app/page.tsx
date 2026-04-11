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
