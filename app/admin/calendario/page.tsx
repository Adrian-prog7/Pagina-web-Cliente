import { createClient } from '@/lib/supabase/server'
import CalendarioBloqueo from '@/components/admin/CalendarioBloqueo'
import type { FechaBloqueada } from '@/types'

export default async function AdminCalendarioPage() {
  const supabase = await createClient()
  const { data } = await supabase.from('fechas_bloqueadas').select('*').order('fecha_inicio')

  return (
    <div>
      <h1 className="font-titulo text-3xl text-verde-bosque mb-8">Gestión de calendario</h1>
      <CalendarioBloqueo inicial={(data as FechaBloqueada[]) || []} />
    </div>
  )
}
