const actividades = [
  { emoji: '🥾', titulo: 'Senderismo', desc: 'Rutas para todos los niveles. Desde paseos familiares hasta ascensos de montaña.' },
  { emoji: '🚵', titulo: 'Ciclismo de montaña', desc: 'Circuitos señalizados entre bosques de pinos y robles centenarios.' },
  { emoji: '🎣', titulo: 'Pesca fluvial', desc: 'El río Tormes, a 10 minutos, ofrece pesca de truchas en temporada.' },
  { emoji: '🦅', titulo: 'Observación de aves', desc: 'La zona es paraíso para birdwatchers con más de 80 especies catalogadas.' },
  { emoji: '🏊', titulo: 'Piscina natural', desc: 'Pozas de agua cristalina a 15 minutos, perfectas para el verano.' },
  { emoji: '⛷️', titulo: 'Esquí', desc: 'Estación de esquí a 45 minutos, con forfaits para todos los niveles.' },
]

export default function SeccionActividades() {
  return (
    <section className="max-w-6xl mx-auto px-4 py-20">
      <h2 className="font-titulo text-4xl text-verde-bosque mb-12 text-center">Qué hacer</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {actividades.map(a => (
          <div key={a.titulo} className="bg-white rounded-2xl p-6 shadow-sm border border-verde-menta/30 hover:shadow-md transition-shadow">
            <span className="text-4xl mb-4 block">{a.emoji}</span>
            <h3 className="font-titulo text-xl text-verde-bosque mb-2">{a.titulo}</h3>
            <p className="text-texto text-sm leading-relaxed">{a.desc}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
