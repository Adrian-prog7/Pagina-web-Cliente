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
