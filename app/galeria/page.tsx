import { createClient } from '@/lib/supabase/server'
import GaleriaGrid from '@/components/galeria/GaleriaGrid'
import type { Imagen } from '@/types'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Galería | Casa Rural',
  description: 'Fotos de nuestra casa rural. Habitaciones, jardín, entorno natural.',
}

export default async function GaleriaPage() {
  const supabase = await createClient()
  const { data } = await supabase.from('imagenes').select('*').order('orden')
  const imagenes = (data as Imagen[]) || []

  return (
    <div className="max-w-6xl mx-auto px-4 py-16">
      <h1 className="font-titulo text-5xl text-verde-bosque mb-4 text-center">Galería</h1>
      <p className="text-center text-texto mb-12">Descubre cada rincón de nuestra casa rural</p>
      <GaleriaGrid imagenes={imagenes} />
    </div>
  )
}
