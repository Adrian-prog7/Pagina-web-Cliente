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
