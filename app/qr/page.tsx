import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Bot, Car, Globe, MapPin, MessageCircle, QrCode, Workflow, Wrench } from 'lucide-react'
import { MarcaLogo } from '@/components/logo'
import { enlaceWhatsApp, formatoCOP, siteConfig } from '@/lib/site-config'
import { paquetes } from '@/lib/catalogo'

export const metadata: Metadata = {
  title: 'URVICOD en tu celular',
  description: 'Presentación y servicios de URVICOD: páginas web, chatbots y software a la medida. Cotiza en 1 minuto.',
  // Página pensada para escaneos QR (campañas impresas), no para buscadores.
  robots: { index: false, follow: true },
}

/** Servicios destacados para la vista rápida del QR (precios desde el catálogo central). */
const destacados = [
  { codigo: 'WEB-ONE', icono: Globe },
  { codigo: 'WEB-BIZ', icono: Globe },
  { codigo: 'MENU-QR', icono: QrCode },
  { codigo: 'CAT-QR', icono: QrCode },
  { codigo: 'BOT-FAQ', icono: Bot },
  { codigo: 'AUTO-BASIC', icono: Workflow },
]

/**
 * Página /qr: destino del código QR impreso y del pie de página.
 * Junta en una sola pantalla móvil: presentación breve, servicios con
 * precios y el botón para cotizar. No aparece en el menú principal.
 */
export default function PaginaQr() {
  return (
    <main id="contenido" className="mx-auto w-full max-w-2xl px-4 pt-24 pb-16 md:px-6">
      {/* Presentación breve */}
      <section aria-labelledby="titulo-qr" className="flex flex-col items-center text-center">
        <MarcaLogo className="h-16 w-auto" />
        <h1 id="titulo-qr" className="mt-4 text-3xl font-bold tracking-tight text-balance">
          URVI<span className="text-sky-400">COD</span>
        </h1>
        <p className="mt-2 max-w-md leading-relaxed text-slate-300">
          Páginas web, chatbots y software a la medida para tu negocio. Precios claros en pesos y cotización gratuita.
        </p>

        <figure className="mt-6 flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.03] py-2 pr-5 pl-2">
          <Image
            src="/aaron-motta.png"
            alt="Aaron Motta, desarrollador de URVICOD"
            width={80}
            height={80}
            className="size-11 rounded-full object-cover object-top"
          />
          <figcaption className="text-left">
            <span className="block text-sm font-semibold">Aaron Motta</span>
            <span className="block text-xs text-slate-400">Desarrollador · hablas directamente conmigo</span>
          </figcaption>
        </figure>

        <p className="mt-4 inline-flex items-center gap-1.5 text-sm text-slate-400">
          <MapPin className="size-4 text-sky-400" aria-hidden="true" />
          {siteConfig.ciudades.join(' · ')} y remoto
        </p>
      </section>

      {/* Servicios con precios */}
      <section aria-labelledby="titulo-servicios-qr" className="mt-10">
        <h2 id="titulo-servicios-qr" className="text-center text-lg font-semibold">
          Servicios y precios
        </h2>
        <ul className="mt-4 flex flex-col gap-2.5">
          {destacados.map(({ codigo, icono: Icono }) => {
            const paquete = paquetes.find((p) => p.codigo === codigo)
            if (!paquete) return null
            return (
              <li key={codigo}>
                <Link
                  href="/cotizar"
                  className="flex min-h-14 items-center gap-3 rounded-2xl border border-white/10 bg-[oklch(0.2_0.045_262)] px-4 py-3 transition-colors hover:border-sky-400/50"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky-400/10 text-sky-400">
                    <Icono className="size-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{paquete.nombre}</span>
                    <span className="block text-xs text-slate-400">
                      desde {formatoCOP.format(paquete.precioBase)}
                      {paquete.periodo}
                    </span>
                  </span>
                  <ArrowRight className="size-4 shrink-0 text-sky-300" aria-hidden="true" />
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      {/* Acciones principales */}
      <section aria-label="Acciones" className="mt-8 flex flex-col gap-3">
        <Link
          href="/cotizar"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-sky-500 px-6 py-3 font-semibold text-white transition-transform hover:scale-[1.02]"
        >
          Cotizar mi proyecto
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
        <a
          href={enlaceWhatsApp('Hola URVICOD, escaneé el código QR y quiero información.')}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-emerald-500 px-6 py-3 font-semibold text-white transition-transform hover:scale-[1.02]"
        >
          <MessageCircle className="size-4" aria-hidden="true" />
          Hablar por WhatsApp
        </a>
        <div className="mt-1 flex items-center justify-center gap-5 text-sm">
          <Link href="/proyectos" className="inline-flex items-center gap-1.5 text-sky-300 underline-offset-4 hover:underline">
            <Wrench className="size-4" aria-hidden="true" />
            Ver proyectos
          </Link>
          <Link href="/" className="inline-flex items-center gap-1.5 text-sky-300 underline-offset-4 hover:underline">
            <Car className="size-4" aria-hidden="true" />
            Sitio completo
          </Link>
        </div>
      </section>

      <p className="mt-8 text-center text-xs leading-relaxed text-slate-500">
        Valores de referencia en COP, sujetos a confirmación de alcance. Sin registro y sin compromiso.
      </p>
    </main>
  )
}
