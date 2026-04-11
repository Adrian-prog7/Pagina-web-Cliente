export type EstadoReserva = 'pendiente' | 'confirmada' | 'cancelada'

export interface Reservacion {
  id: string
  nombre: string
  email: string
  telefono: string
  num_personas: number
  fecha_inicio: string  // YYYY-MM-DD
  fecha_fin: string     // YYYY-MM-DD
  notas: string | null
  estado: EstadoReserva
  created_at: string
}

export interface FechaBloqueada {
  id: string
  fecha_inicio: string
  fecha_fin: string
  motivo: string | null
}

export interface Precio {
  id: string
  temporada: string
  precio_noche: number
  descripcion: string | null
}

export interface Imagen {
  id: string
  url: string
  titulo: string | null
  orden: number
}

export interface FormularioReservaData {
  nombre: string
  email: string
  telefono: string
  num_personas: number
  fecha_inicio: string
  fecha_fin: string
  notas: string | null
}
