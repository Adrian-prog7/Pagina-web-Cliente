import type { Metadata } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import './globals.css'
import 'react-day-picker/style.css'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' })

export const metadata: Metadata = {
  title: 'Casa Rural | Alojamiento Rural',
  description: 'Alquila nuestra casa rural. Disfruta de la naturaleza, rutas y tranquilidad.',
  openGraph: {
    type: 'website',
    locale: 'es_ES',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={`${inter.variable} ${playfair.variable} font-cuerpo bg-crema text-texto`}>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  )
}
