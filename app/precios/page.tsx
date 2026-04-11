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
