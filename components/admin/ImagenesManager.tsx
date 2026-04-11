'use client'
import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Imagen } from '@/types'

export default function ImagenesManager({ inicial }: { inicial: Imagen[] }) {
  const [imagenes, setImagenes] = useState(inicial)
  const [subiendo, setSubiendo] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()

  async function subirImagen(file: File) {
    setSubiendo(true)
    const ext = file.name.split('.').pop()
    const nombre = `${Date.now()}.${ext}`

    const { data: storageData, error: storageError } = await supabase.storage
      .from('imagenes-casa')
      .upload(nombre, file, { contentType: file.type })

    if (storageError || !storageData) {
      alert('Error al subir la imagen')
      setSubiendo(false)
      return
    }

    const { data: { publicUrl } } = supabase.storage
      .from('imagenes-casa')
      .getPublicUrl(storageData.path)

    const maxOrden = imagenes.length > 0 ? Math.max(...imagenes.map(i => i.orden)) : 0

    const { data, error } = await supabase.from('imagenes').insert({
      url: publicUrl,
      titulo: file.name.replace(/\.[^.]+$/, ''),
      orden: maxOrden + 1,
    }).select().single()

    if (!error && data) {
      setImagenes(prev => [...prev, data as Imagen])
    }
    setSubiendo(false)
  }

  async function eliminar(img: Imagen) {
    const parts = img.url.split('/imagenes-casa/')
    if (parts.length < 2 || !parts[1]) {
      alert('No se puede eliminar: ruta de archivo no reconocida')
      return
    }
    const path = parts[1]

    const { error: storageError } = await supabase.storage.from('imagenes-casa').remove([path])
    if (storageError) {
      alert('Error al eliminar el archivo de almacenamiento')
      return
    }

    const { error: dbError } = await supabase.from('imagenes').delete().eq('id', img.id)
    if (dbError) {
      alert('Error al eliminar el registro de la imagen')
      return
    }

    setImagenes(prev => prev.filter(i => i.id !== img.id))
  }

  async function moverOrden(id: string, direccion: 'arriba' | 'abajo') {
    const idx = imagenes.findIndex(i => i.id === id)
    if ((direccion === 'arriba' && idx === 0) || (direccion === 'abajo' && idx === imagenes.length - 1)) return

    const nuevo = [...imagenes]
    const swap = direccion === 'arriba' ? idx - 1 : idx + 1;
    [nuevo[idx], nuevo[swap]] = [nuevo[swap], nuevo[idx]]

    const updates = [
      { id: nuevo[idx].id, orden: idx },
      { id: nuevo[swap].id, orden: swap },
    ]

    await Promise.all(updates.map(u => supabase.from('imagenes').update({ orden: u.orden }).eq('id', u.id)))
    setImagenes(nuevo.map((img, i) => ({ ...img, orden: i })))
  }

  return (
    <div>
      <div className="mb-6">
        <input ref={inputRef} type="file" accept="image/*" className="hidden"
          onChange={e => { if (e.target.files?.[0]) subirImagen(e.target.files[0]) }} />
        <button onClick={() => inputRef.current?.click()} disabled={subiendo}
          className="btn-primario disabled:opacity-50">
          {subiendo ? 'Subiendo...' : '+ Subir imagen'}
        </button>
      </div>

      {imagenes.length === 0 ? (
        <p className="text-gray-500 text-center py-12">No hay imágenes. Sube la primera.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {imagenes.map((img, idx) => (
            <div key={img.id} className="bg-white rounded-xl overflow-hidden shadow-sm">
              <div className="aspect-video bg-verde-menta/20 overflow-hidden">
                <img src={img.url} alt={img.titulo || ''} className="w-full h-full object-cover" />
              </div>
              <div className="p-3 space-y-2">
                <p className="text-sm font-medium text-texto truncate">{img.titulo || 'Sin título'}</p>
                <div className="flex gap-2">
                  <button onClick={() => moverOrden(img.id, 'arriba')} disabled={idx === 0}
                    className="text-xs bg-verde-menta/50 text-verde-bosque px-2 py-1 rounded disabled:opacity-30">↑</button>
                  <button onClick={() => moverOrden(img.id, 'abajo')} disabled={idx === imagenes.length - 1}
                    className="text-xs bg-verde-menta/50 text-verde-bosque px-2 py-1 rounded disabled:opacity-30">↓</button>
                  <button onClick={() => eliminar(img)}
                    className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded hover:bg-red-200 ml-auto">
                    Eliminar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
