'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function AdminLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    setLoading(false)
    if (error) {
      setError('Email o contraseña incorrectos')
    } else {
      router.push('/admin/reservas')
    }
  }

  return (
    <div className="min-h-screen bg-crema flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl p-8 shadow-md w-full max-w-sm">
        <h1 className="font-titulo text-3xl text-verde-bosque mb-2 text-center">Admin</h1>
        <p className="text-center text-gray-500 text-sm mb-8">Panel de administración — Casa Rural</p>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-texto mb-1">Email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
              className="w-full border border-verde-menta rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-verde-bosque" />
          </div>
          <div>
            <label className="block text-sm font-medium text-texto mb-1">Contraseña</label>
            <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
              className="w-full border border-verde-menta rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-verde-bosque" />
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button type="submit" disabled={loading}
            className="btn-primario w-full py-3 disabled:opacity-50">
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  )
}
