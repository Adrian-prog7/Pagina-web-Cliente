import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { validarFormulario } from '@/lib/validacion'
import { enviarEmailVisitante, enviarEmailAdmin } from '@/lib/emails'
import type { FormularioReservaData } from '@/types'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(request: NextRequest) {
  let data: FormularioReservaData

  try {
    data = await request.json()
  } catch {
    return NextResponse.json({ error: 'Formato de datos inválido' }, { status: 400 })
  }

  const error = validarFormulario(data)
  if (error) {
    return NextResponse.json({ error }, { status: 400 })
  }

  const { error: dbError } = await supabase.from('reservaciones').insert({
    nombre: data.nombre.trim(),
    email: data.email.trim(),
    telefono: data.telefono.trim(),
    num_personas: data.num_personas,
    fecha_inicio: data.fecha_inicio,
    fecha_fin: data.fecha_fin,
    notas: data.notas?.trim() || null,
    estado: 'pendiente',
  })

  if (dbError) {
    console.error('DB error:', dbError)
    return NextResponse.json({ error: 'Error al guardar la reserva' }, { status: 500 })
  }

  await Promise.all([
    enviarEmailVisitante(data),
    enviarEmailAdmin(data),
  ])

  return NextResponse.json({ ok: true })
}
