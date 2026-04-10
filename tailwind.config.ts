import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        crema: '#FAFAF7',
        texto: '#2C2C2C',
        verde: {
          bosque: '#2D7A4F',
          menta: '#A8D5B5',
          lima: '#6BBF59',
        },
      },
      fontFamily: {
        titulo: ['var(--font-playfair)', 'serif'],
        cuerpo: ['var(--font-inter)', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
