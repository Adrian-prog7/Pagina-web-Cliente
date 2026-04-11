'use client'
import { useState } from 'react'
import { DayPicker, DateRange } from 'react-day-picker'
import { es } from 'date-fns/locale'
import { createClient } from '@/lib/supabase/client'
import type { FechaBloqueada } from '@/types'

export default function CalendarioBloqueo({ inicial }: { inicial: FechaBloqueada[] }) {
  const [bloqueadas, setBloqueadas] = useState(inicial)
  const [range, setRange] = useState<DateRange | undefined>()
  const [motivo, setMotivo] = useState('')
  const [guardando, setGuardando] = useState(false)
  const supabase = createClient()

  async function bloquear() {
    if (!range?.from || !range?.to) return
    setGuardando(true)
    const { data, error } = await supabase.from('fechas_bloqueadas').insert({
      fecha_inicio: range.from.toISOString().split('T')[0],
      fecha_fin: range.to.toISOString().split('T')[0],
      motivo: motivo || null,
    }).select().single()

    if (!error && data) {
      setBloqueadas(prev => [...prev, data as FechaBloqueada])
      setRange(undefined)
      setMotivo('')
    }
    setGuardando(false)
  }

  async function desbloquear(id: string) {
    const { error } = await supabase.from('fechas_bloqueadas').delete().eq('id', id)
    if (!error) setBloqueadas(prev => prev.filter(f => f.id !== id))
  }

  const disabled = bloqueadas.map(f => ({
    from: new Date(f.fecha_inicio + 'T00:00:00'),
    to: new Date(f.fecha_fin + 'T00:00:00'),
  }))

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <div>
        <h2 className="font-semibold text-verde-bosque mb-4">Selecciona fechas a bloquear</h2>
        <DayPicker mode="range" selected={range} onSelect={setRange}
          disabled={disabled} locale={es} numberOfMonths={1} />
        <div className="mt-4 space-y-3">
          <input type="text" placeholder="Motivo (opcional)"
            value={motivo} onChange={e => setMotivo(e.target.value)}
            className="w-full border border-verde-menta rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-verde-bosque" />
          <button onClick={bloquear} disabled={!range?.from || !range?.to || guardando}
            className="btn-primario w-full disabled:opacity-50">
            {guardando ? 'Guardando...' : 'Bloquear fechas'}
          </button>
        </div>
      </div>

      <div>
        <h2 className="font-semibold text-verde-bosque mb-4">Fechas bloqueadas</h2>
        {bloqueadas.length === 0 ? (
          <p className="text-gray-500 text-sm">No hay fechas bloqueadas.</p>
        ) : (
          <ul className="space-y-2">
            {bloqueadas.map(f => (
              <li key={f.id} className="flex items-center justify-between bg-white rounded-lg px-4 py-3 shadow-sm">
                <div>
                  <span className="font-medium text-sm">{f.fecha_inicio} → {f.fecha_fin}</span>
                  {f.motivo && <p className="text-xs text-gray-500">{f.motivo}</p>}
                </div>
                <button onClick={() => desbloquear(f.id)}
                  className="text-red-500 hover:text-red-700 text-xs font-medium">
                  Desbloquear
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
