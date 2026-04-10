import { validarFormulario, fechasValidas } from '@/lib/validacion'

describe('validarFormulario', () => {
  const base = {
    nombre: 'Ana García',
    email: 'ana@email.com',
    telefono: '600123456',
    num_personas: 2,
    fecha_inicio: '2026-07-01',
    fecha_fin: '2026-07-07',
    notas: '',
  }

  it('returns null for valid data', () => {
    expect(validarFormulario(base)).toBeNull()
  })

  it('returns error for missing nombre', () => {
    expect(validarFormulario({ ...base, nombre: '' })).toMatch(/nombre/)
  })

  it('returns error for invalid email', () => {
    expect(validarFormulario({ ...base, email: 'noesvalido' })).toMatch(/email/)
  })

  it('returns error for missing telefono', () => {
    expect(validarFormulario({ ...base, telefono: '' })).toMatch(/teléfono/)
  })

  it('returns error for zero personas', () => {
    expect(validarFormulario({ ...base, num_personas: 0 })).toMatch(/personas/)
  })
})

describe('fechasValidas', () => {
  it('returns true when start is before end', () => {
    expect(fechasValidas('2026-07-01', '2026-07-07')).toBe(true)
  })

  it('returns false when start equals end', () => {
    expect(fechasValidas('2026-07-01', '2026-07-01')).toBe(false)
  })

  it('returns false when start is after end', () => {
    expect(fechasValidas('2026-07-07', '2026-07-01')).toBe(false)
  })

  it('returns false when start is in the past', () => {
    expect(fechasValidas('2020-01-01', '2020-01-07')).toBe(false)
  })
})
