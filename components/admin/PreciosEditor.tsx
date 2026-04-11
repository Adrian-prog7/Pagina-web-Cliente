'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Precio } from '@/types'

export default function PreciosEditor({ inicial }: { inicial: Precio[] }) {
  const [precios, setPrecios] = useState(inicial)
  const [guardando, setGuardando] = useState<string | null>(null)
  const [errorId, setErrorId] = useState<string | null>(null)
  const supabase = createClient()

  async function guardar(p: Precio) {
    setGuardando(p.id)
    setErrorId(null)
    const { error } = await supabase.from('precios')
      .update({ precio_noche: p.precio_noche, descripcion: p.descripcion })
      .eq('id', p.id)
    setGuardando(null)
    if (error) {
      setErrorId(p.id)
    }
  }

  function actualizar(id: string, campo: keyof Precio, valor: string | number) {
    setPrecios(prev => prev.map(p => p.id === id ? { ...p, [campo]: valor } : p))
  }

  return (
    <div className="space-y-4">
      {precios.map(p => (
        <div key={p.id} className="bg-white rounded-xl p-6 shadow-sm flex items-end gap-4 flex-wrap">
          <div>
            <label className="block text-sm font-medium text-texto mb-1">Temporada</label>
            <p className="font-titulo text-xl text-verde-bosque">{p.temporada}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-texto mb-1">Precio/noche (€)</label>
            <input type="number" min={0} value={p.precio_noche}
              onChange={e => actualizar(p.id, 'precio_noche', +e.target.value)}
              className="border border-verde-menta rounded-lg px-4 py-2 w-32 focus:outline-none focus:ring-2 focus:ring-verde-bosque" />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-texto mb-1">Descripción</label>
            <input type="text" value={p.descripcion || ''}
              onChange={e => actualizar(p.id, 'descripcion', e.target.value)}
              className="border border-verde-menta rounded-lg px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-verde-bosque" />
          </div>
          <div className="flex flex-col items-end gap-1">
            <button onClick={() => guardar(p)} disabled={guardando === p.id}
              className="btn-primario disabled:opacity-50">
              {guardando === p.id ? 'Guardando...' : 'Guardar'}
            </button>
            {errorId === p.id && (
              <p className="text-xs text-red-600">Error al guardar. Inténtalo de nuevo.</p>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
