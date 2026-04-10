import type { Precio } from '@/types'

const colores: Record<string, string> = {
  Alta: 'border-t-4 border-t-verde-lima',
  Media: 'border-t-4 border-t-verde-bosque',
  Baja: 'border-t-4 border-t-verde-menta',
}

export default function TablaPrecios({ precios }: { precios: Precio[] }) {
  return (
    <div className="grid sm:grid-cols-3 gap-8">
      {precios.map(p => (
        <div key={p.id} className={`bg-white rounded-2xl p-8 shadow-sm ${colores[p.temporada] || ''}`}>
          <h3 className="font-titulo text-2xl text-verde-bosque mb-1">Temporada {p.temporada}</h3>
          {p.descripcion && <p className="text-sm text-gray-500 mb-6">{p.descripcion}</p>}
          <p className="text-5xl font-bold text-verde-lima mb-1">{p.precio_noche}€</p>
          <p className="text-gray-500 text-sm">por noche</p>
        </div>
      ))}
    </div>
  )
}
