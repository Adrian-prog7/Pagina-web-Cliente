import { createClient } from '@/lib/supabase/server'
import PreciosEditor from '@/components/admin/PreciosEditor'
import type { Precio } from '@/types'

export default async function AdminPreciosPage() {
  const supabase = await createClient()
  const { data } = await supabase.from('precios').select('*')

  return (
    <div>
      <h1 className="font-titulo text-3xl text-verde-bosque mb-8">Gestión de precios</h1>
      <PreciosEditor inicial={(data as Precio[]) || []} />
    </div>
  )
}
