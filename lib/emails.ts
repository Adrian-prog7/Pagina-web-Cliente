import { Resend } from 'resend'
import type { FormularioReservaData } from '@/types'

const resend = new Resend(process.env.RESEND_API_KEY)
const ADMIN_EMAIL = process.env.ADMIN_EMAIL!

export async function enviarEmailVisitante(data: FormularioReservaData) {
  return resend.emails.send({
    from: 'Casa Rural <noreply@resend.dev>',
    to: data.email,
    subject: 'Hemos recibido tu solicitud de reserva — Casa Rural',
    html: `
      <div style="font-family:Inter,sans-serif;max-width:600px;margin:0 auto;background:#FAFAF7;padding:32px;border-radius:12px;">
        <h1 style="font-family:Georgia,serif;color:#2D7A4F;margin-bottom:8px;">Casa Rural</h1>
        <h2 style="color:#2C2C2C;font-weight:normal;margin-bottom:24px;">Solicitud recibida correctamente</h2>
        <p>Hola <strong>${data.nombre}</strong>,</p>
        <p>Hemos recibido tu solicitud de reserva para las fechas <strong>${data.fecha_inicio}</strong> — <strong>${data.fecha_fin}</strong> (${data.num_personas} persona/s).</p>
        <p>El propietario revisará tu solicitud y se pondrá en contacto contigo en breve.</p>
        <div style="background:#A8D5B5;border-radius:8px;padding:16px;margin:24px 0;color:#2D7A4F;">
          <strong>Resumen de tu solicitud:</strong><br/>
          📅 Entrada: ${data.fecha_inicio}<br/>
          📅 Salida: ${data.fecha_fin}<br/>
          👥 Personas: ${data.num_personas}<br/>
          ${data.notas ? `📝 Notas: ${data.notas}` : ''}
        </div>
        <p style="color:#666;font-size:14px;">Si tienes alguna duda, responde a este correo.</p>
      </div>
    `,
  })
}

export async function enviarEmailAdmin(data: FormularioReservaData) {
  return resend.emails.send({
    from: 'Casa Rural <noreply@resend.dev>',
    to: ADMIN_EMAIL,
    subject: `Nueva solicitud de reserva — ${data.nombre} (${data.fecha_inicio} al ${data.fecha_fin})`,
    html: `
      <div style="font-family:Inter,sans-serif;max-width:600px;margin:0 auto;background:#FAFAF7;padding:32px;border-radius:12px;">
        <h1 style="font-family:Georgia,serif;color:#2D7A4F;">Nueva solicitud de reserva</h1>
        <table style="width:100%;border-collapse:collapse;margin-top:16px;">
          <tr><td style="padding:8px 0;color:#666;width:120px;">Nombre</td><td><strong>${data.nombre}</strong></td></tr>
          <tr><td style="padding:8px 0;color:#666;">Email</td><td><a href="mailto:${data.email}">${data.email}</a></td></tr>
          <tr><td style="padding:8px 0;color:#666;">Teléfono</td><td><a href="tel:${data.telefono}">${data.telefono}</a></td></tr>
          <tr><td style="padding:8px 0;color:#666;">Entrada</td><td>${data.fecha_inicio}</td></tr>
          <tr><td style="padding:8px 0;color:#666;">Salida</td><td>${data.fecha_fin}</td></tr>
          <tr><td style="padding:8px 0;color:#666;">Personas</td><td>${data.num_personas}</td></tr>
          <tr><td style="padding:8px 0;color:#666;">Notas</td><td>${data.notas || '—'}</td></tr>
        </table>
        <a href="${process.env.NEXT_PUBLIC_SITE_URL || ''}/admin/reservas"
           style="display:inline-block;margin-top:24px;background:#2D7A4F;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;">
          Ver en el panel admin
        </a>
      </div>
    `,
  })
}
