import type { Imagen } from '@/types'

export default function GaleriaGrid({ imagenes }: { imagenes: Imagen[] }) {
  if (imagenes.length === 0) {
    return (
      <p className="text-center text-gray-500 py-20">
        Pronto añadiremos fotos de la casa.
      </p>
    )
  }

  return (
    <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
      {imagenes.map(img => (
        <div key={img.id} className="break-inside-avoid rounded-xl overflow-hidden">
          <img
            src={img.url}
            alt={img.titulo || 'Casa rural'}
            className="w-full object-cover hover:opacity-95 transition-opacity"
          />
          {img.titulo && (
            <p className="text-sm text-gray-600 mt-1 px-1">{img.titulo}</p>
          )}
        </div>
      ))}
    </div>
  )
}
