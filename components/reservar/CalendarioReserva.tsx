'use client'
import { DayPicker, DateRange } from 'react-day-picker'
import { es } from 'date-fns/locale'
import type { FechaBloqueada } from '@/types'

interface Props {
  fechasBloqueadas: FechaBloqueada[]
  selected: DateRange | undefined
  onSelect: (range: DateRange | undefined) => void
}

function rangesToDisabled(fechas: FechaBloqueada[]): { from: Date; to: Date }[] {
  return fechas.map(f => ({
    from: new Date(f.fecha_inicio + 'T00:00:00'),
    to: new Date(f.fecha_fin + 'T00:00:00'),
  }))
}

export default function CalendarioReserva({ fechasBloqueadas, selected, onSelect }: Props) {
  const disabled = [
    { before: new Date() },
    ...rangesToDisabled(fechasBloqueadas),
  ]

  return (
    <div className="flex justify-center">
      <DayPicker
        mode="range"
        selected={selected}
        onSelect={onSelect}
        disabled={disabled}
        locale={es}
        numberOfMonths={2}
        modifiersClassNames={{
          selected: 'bg-verde-bosque text-white rounded',
          range_middle: 'bg-verde-menta text-verde-bosque',
          today: 'font-bold text-verde-lima',
          disabled: 'opacity-30 line-through',
        }}
      />
    </div>
  )
}
