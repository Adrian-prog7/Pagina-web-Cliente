'use client'
import { useState } from 'react'
import { DateRange } from 'react-day-picker'
import CalendarioReserva from './CalendarioReserva'
import type { FechaBloqueada } from '@/types'

interface Props {
  fechasBloqueadas: FechaBloqueada[]
}

function formatDate(d: Date): string {
  return d.toISOString().split('T')[0]
}

export default function FormularioReserva({ fechasBloqueadas }: Props) {
  const [range, setRange] = useState<DateRange | undefined>()
  const [form, setForm] = useState({ nombre: '', email: '', telefono: '', num_personas: 1, notas: '' })
  const [enviando, setEnviando] = useState(false)
  const [exito, setExito] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!range?.from || !range?.to) {
      setErrorMsg('Por favor selecciona las fechas de entrada y salida en el calendario.')
      return
    }
    setErrorMsg('')
    setEnviando(true)

    const res = await fetch('/api/reservar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        fecha_inicio: formatDate(range.from),
        fecha_fin: formatDate(range.to),
      }),
    })

    const json = await res.json()
    setEnviando(false)

    if (res.ok) {
      setExito(true)
    } else {
      setErrorMsg(json.error || 'Ha ocurrido un error. Inténtalo de nuevo.')
    }
  }

  if (exito) {
    return (
      <div className="text-center py-16 bg-verde-menta/20 rounded-2xl">
        <div className="text-6xl mb-4">✅</div>
        <h2 className="font-titulo text-3xl text-verde-bosque mb-4">¡Solicitud enviada!</h2>
        <p className="text-texto max-w-md mx-auto">
          Hemos recibido tu solicitud. Recibirás un email de confirmación y el propietario se pondrá en contacto contigo en breve.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div>
        <h2 className="font-titulo text-2xl text-verde-bosque mb-6">1. Selecciona las fechas</h2>
        <CalendarioReserva fechasBloqueadas={fechasBloqueadas} selected={range} onSelect={setRange} />
        {range?.from && range?.to && (
          <p className="text-center text-verde-bosque mt-4 font-medium">
            {formatDate(range.from)} → {formatDate(range.to)}
          </p>
        )}
      </div>

      <div>
        <h2 className="font-titulo text-2xl text-verde-bosque mb-6">2. Tus datos</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {[
            { name: 'nombre', label: 'Nombre completo', type: 'text', required: true },
            { name: 'email', label: 'Email', type: 'email', required: true },
            { name: 'telefono', label: 'Teléfono', type: 'tel', required: true },
            { name: 'num_personas', label: 'Número de personas', type: 'number', required: true },
          ].map(field => (
            <div key={field.name}>
              <label className="block text-sm font-medium text-texto mb-1">{field.label}</label>
              <input
                type={field.type}
                required={field.required}
                min={field.name === 'num_personas' ? 1 : undefined}
                max={field.name === 'num_personas' ? 20 : undefined}
                value={form[field.name as keyof typeof form]}
                onChange={e => setForm(f => ({ ...f, [field.name]: field.type === 'number' ? +e.target.value : e.target.value }))}
                className="w-full border border-verde-menta rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-verde-bosque bg-white"
              />
            </div>
          ))}
        </div>
        <div className="mt-4">
          <label className="block text-sm font-medium text-texto mb-1">Notas adicionales (opcional)</label>
          <textarea
            rows={3}
            value={form.notas}
            onChange={e => setForm(f => ({ ...f, notas: e.target.value }))}
            className="w-full border border-verde-menta rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-verde-bosque bg-white"
            placeholder="Alergias, necesidades especiales, mascotas..."
          />
        </div>
      </div>

      {errorMsg && (
        <p className="text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">{errorMsg}</p>
      )}

      <button type="submit" disabled={enviando} className="btn-primario w-full py-4 text-lg disabled:opacity-50">
        {enviando ? 'Enviando solicitud...' : 'Enviar solicitud de reserva'}
      </button>

      <p className="text-sm text-gray-500 text-center">
        No se realiza ningún pago online. El propietario contactará contigo para confirmar y gestionar el pago.
      </p>
    </form>
  )
}
