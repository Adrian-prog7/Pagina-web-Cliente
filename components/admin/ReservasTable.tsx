'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Reservacion, EstadoReserva } from '@/types'

const estadoColores: Record<EstadoReserva, string> = {
  pendiente: 'bg-yellow-100 text-yellow-800',
  confirmada: 'bg-green-100 text-green-800',
  cancelada: 'bg-red-100 text-red-800',
}

export default function ReservasTable({ reservaciones }: { reservaciones: Reservacion[] }) {
  const [items, setItems] = useState(reservaciones)
  const [errorId, setErrorId] = useState<string | null>(null)
  const supabase = createClient()

  async function cambiarEstado(id: string, estado: EstadoReserva) {
    setErrorId(null)
    const { error } = await supabase.from('reservaciones').update({ estado }).eq('id', id)
    if (!error) {
      setItems(prev => prev.map(r => r.id === id ? { ...r, estado } : r))
    } else {
      setErrorId(id)
    }
  }

  if (items.length === 0) {
    return <p className="text-gray-500 py-8 text-center">No hay reservas todavía.</p>
  }

  return (
    <div className="space-y-2">
      {errorId && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-4 py-2">
          Error al actualizar el estado. Recarga la página e inténtalo de nuevo.
        </p>
      )}
    <div className="overflow-x-auto">
      <table className="w-full bg-white rounded-xl shadow-sm text-sm">
        <thead className="bg-verde-menta/30 text-verde-bosque">
          <tr>
            {['Nombre', 'Email', 'Teléfono', 'Entrada', 'Salida', 'Personas', 'Estado', 'Acciones'].map(h => (
              <th key={h} className="px-4 py-3 text-left font-semibold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {items.map(r => (
            <tr key={r.id} className="hover:bg-crema">
              <td className="px-4 py-3 font-medium">{r.nombre}</td>
              <td className="px-4 py-3">{r.email}</td>
              <td className="px-4 py-3">{r.telefono}</td>
              <td className="px-4 py-3">{r.fecha_inicio}</td>
              <td className="px-4 py-3">{r.fecha_fin}</td>
              <td className="px-4 py-3 text-center">{r.num_personas}</td>
              <td className="px-4 py-3">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${estadoColores[r.estado]}`}>
                  {r.estado}
                </span>
              </td>
              <td className="px-4 py-3">
                <div className="flex gap-2">
                  {r.estado !== 'confirmada' && (
                    <button onClick={() => cambiarEstado(r.id, 'confirmada')}
                      className="text-xs bg-verde-bosque text-white px-2 py-1 rounded hover:bg-verde-lima transition-colors">
                      Confirmar
                    </button>
                  )}
                  {r.estado !== 'cancelada' && (
                    <button onClick={() => cambiarEstado(r.id, 'cancelada')}
                      className="text-xs bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600 transition-colors">
                      Cancelar
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    </div>
  )
}
