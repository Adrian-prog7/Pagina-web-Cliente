import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import type { Imagen } from '@/types'

export default async function GaleriaResumen() {
  const supabase = await createClient()
  const { data: imagenes } = await supabase
    .from('imagenes')
    .select('*')
    .order('orden')
    .limit(6)

  return (
    <section className="bg-verde-menta/20 py-20">
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="font-titulo text-4xl text-verde-bosque mb-12 text-center">Galería</h2>
        {imagenes && imagenes.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
            {(imagenes as Imagen[]).map(img => (
              <div key={img.id} className="aspect-square rounded-xl overflow-hidden bg-verde-menta/30">
                <img src={img.url} alt={img.titulo || 'Casa rural'} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="aspect-square rounded-xl bg-verde-menta/30 flex items-center justify-center text-verde-bosque text-sm">
                Foto {i + 1}
              </div>
            ))}
          </div>
        )}
        <div className="text-center">
          <Link href="/galeria" className="btn-secundario">Ver galería completa</Link>
        </div>
      </div>
    </section>
  )
}
