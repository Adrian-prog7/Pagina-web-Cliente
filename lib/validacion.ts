import type { FormularioReservaData } from '@/types'

export function validarFormulario(data: FormularioReservaData): string | null {
  if (!data.nombre.trim()) return 'El nombre es obligatorio'
  if (!data.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return 'El email no es válido'
  }
  if (!data.telefono.trim()) return 'El teléfono es obligatorio'
  if (!data.num_personas || data.num_personas < 1) {
    return 'El número de personas debe ser al menos 1'
  }
  if (!fechasValidas(data.fecha_inicio, data.fecha_fin)) {
    return 'Las fechas seleccionadas no son válidas'
  }
  return null
}

export function fechasValidas(inicio: string, fin: string): boolean {
  const hoy = new Date()
  hoy.setHours(0, 0, 0, 0)
  const fechaInicio = new Date(inicio)
  const fechaFin = new Date(fin)
  return fechaInicio >= hoy && fechaFin > fechaInicio
}
