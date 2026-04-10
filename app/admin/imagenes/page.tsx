import { createClient } from '@/lib/supabase/server'
import ImagenesManager from '@/components/admin/ImagenesManager'
import type { Imagen } from '@/types'

export default async function AdminImagenesPage() {
  const supabase = await createClient()
  const { data } = await supabase.from('imagenes').select('*').order('orden')

  return (
    <div>
      <h1 className="font-titulo text-3xl text-verde-bosque mb-8">Gestión de imágenes</h1>
      <ImagenesManager inicial={(data as Imagen[]) || []} />
    </div>
  )
}
