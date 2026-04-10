export default function SeccionCasa() {
  return (
    <section className="max-w-6xl mx-auto px-4 py-20">
      <div className="grid md:grid-cols-2 gap-12 items-center">
        <div>
          <h2 className="font-titulo text-4xl text-verde-bosque mb-6">La Casa</h2>
          <p className="text-lg text-texto leading-relaxed mb-4">
            Una auténtica casa rural restaurada con mimo, donde cada rincón invita al descanso.
            Capacidad para hasta 8 personas, con todas las comodidades modernas sin perder el
            encanto tradicional.
          </p>
          <ul className="space-y-2 text-texto">
            {['4 habitaciones', 'Jardín privado', 'Barbacoa', 'Wi-Fi incluido', 'Chimenea'].map(item => (
              <li key={item} className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-verde-lima flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-verde-menta/30 rounded-2xl h-80 flex items-center justify-center text-verde-bosque text-lg font-titulo">
          Foto de la casa
        </div>
      </div>
    </section>
  )
}
