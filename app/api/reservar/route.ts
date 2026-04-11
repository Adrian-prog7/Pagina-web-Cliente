import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { validarFormulario } from '@/lib/validacion'
import { enviarEmailVisitante, enviarEmailAdmin } from '@/lib/emails'
import type { FormularioReservaData } from '@/types'

export async function POST(request: NextRequest) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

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

  // Comprobar solapamiento con reservas confirmadas y fechas bloqueadas
  const { data: solapadas } = await supabase
    .from('reservaciones')
    .select('id')
    .eq('estado', 'confirmada')
    .lte('fecha_inicio', data.fecha_fin)
    .gte('fecha_fin', data.fecha_inicio)

  const { data: bloqueadas } = await supabase
    .from('fechas_bloqueadas')
    .select('id')
    .lte('fecha_inicio', data.fecha_fin)
    .gte('fecha_fin', data.fecha_inicio)

  if ((solapadas && solapadas.length > 0) || (bloqueadas && bloqueadas.length > 0)) {
    return NextResponse.json(
      { error: 'Las fechas seleccionadas no están disponibles. Por favor elige otras fechas.' },
      { status: 409 }
    )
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

  // Emails son best-effort: el booking ya está confirmado aunque fallen
  try {
    await Promise.all([
      enviarEmailVisitante(data),
      enviarEmailAdmin(data),
    ])
  } catch (emailError) {
    console.error('Email error (non-fatal):', emailError)
  }

  return NextResponse.json({ ok: true })
}
