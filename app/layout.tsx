import type { Metadata, Viewport } from 'next'
import { Inter, Space_Grotesk } from 'next/font/google'
import './globals.css'

/** Tipografías optimizadas por Next (se descargan en build, sin llamadas externas en el cliente). */
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk', display: 'swap' })

const urlBase = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://urvicod-web.vercel.app'

/** Metadatos SEO y de redes sociales (Open Graph). */
export const metadata: Metadata = {
  metadataBase: new URL(urlBase),
  title: {
    default: 'URVICOD | Páginas web, software a la medida y chatbots en Villavicencio',
    template: '%s | URVICOD',
  },
  description:
    'URVICOD crea páginas web, software a la medida y chatbots para negocios en Villavicencio, Bogotá y Acacías. Precios claros en COP y cotización gratuita.',
  keywords: [
    'desarrollo de páginas web Villavicencio',
    'software a la medida Colombia',
    'chatbots para negocios',
    'menú digital QR',
    'catálogo digital',
    'URVICOD',
  ],
  authors: [{ name: 'Aaron Motta - URVICOD' }],
  openGraph: {
    title: 'URVICOD | Páginas web, software y chatbots',
    description: 'Digitaliza tu negocio: precios claros en COP, pago por etapas y soporte real. Villavicencio · Bogotá · Acacías.',
    type: 'website',
    locale: 'es_CO',
    siteName: 'URVICOD',
  },
  robots: { index: true, follow: true },
  icons: { icon: '/icon.svg' },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#0a1128',
  width: 'device-width',
  initialScale: 1,
}

/**
 * Layout raíz: tipografías y contenedor HTML.
 * El chrome de marketing (encabezado, pie, chat) vive en `app/(sitio)/layout.tsx`.
 * El portal interno de licencias usa `app/(portal)/layout.tsx`.
 */
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="overflow-x-hidden antialiased">{children}</body>
    </html>
  )
}
