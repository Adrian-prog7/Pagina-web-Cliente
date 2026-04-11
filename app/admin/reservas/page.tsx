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
