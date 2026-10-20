import { ArrowRight, MessageCircle, MapPin } from 'lucide-react'
import { VentanaCodigo } from '@/components/ventana-codigo'
import { enlaceWhatsApp, siteConfig } from '@/lib/site-config'

const tecnologias = ['Next.js', 'React', 'TypeScript', 'Node.js', 'Python', 'PostgreSQL', 'APIs REST', 'Tailwind CSS']

/** Sección principal (Hero) del Prototipo A: titular, llamados a la acción y ventana de código. */
export function Hero() {
  return (
    <section id="inicio" className="relative overflow-hidden pt-32 pb-16 md:pt-40 md:pb-24">
      {/* Fondos decorativos */}
      <div aria-hidden="true" className="fondo-rejilla absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_25%,transparent_75%)]" />
      <div aria-hidden="true" className="absolute -top-40 left-1/2 size-[36rem] -translate-x-1/2 rounded-full bg-sky-500/20 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 md:px-6 lg:grid-cols-2">
        <div className="flex flex-col items-start gap-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">
            <span className="relative flex size-2">
              <span className="absolute size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative size-2 rounded-full bg-emerald-400" />
            </span>
            Agenda abierta para nuevos proyectos
          </span>

          <h1 className="text-4xl leading-tight font-bold tracking-tight md:text-6xl">
            Páginas web y software que{' '}
            <span className="bg-gradient-to-r from-sky-400 to-cyan-300 bg-clip-text text-transparent">hacen crecer</span> tu negocio
          </h1>

          <p className="max-w-xl text-lg leading-relaxed text-slate-300">
            En URVICOD desarrollamos páginas web, software a la medida y chatbots para micro y pequeñas empresas.
            Precios claros en pesos, pago por etapas y acompañamiento real.
          </p>

          <p className="inline-flex items-center gap-2 text-sm text-slate-400">
            <MapPin className="size-4 text-sky-400" aria-hidden="true" />
            Atención en {siteConfig.ciudades.join(' · ')} y remoto
          </p>

          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href="#cotizar"
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-sky-500 px-6 py-3 font-semibold text-white transition-transform hover:scale-105"
            >
              Cotizar mi proyecto
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </a>
            <a
              href={enlaceWhatsApp('Hola URVICOD, quiero información sobre sus servicios.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-6 py-3 font-semibold transition-colors hover:bg-white/10"
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              Hablar por WhatsApp
            </a>
          </div>
        </div>

        <VentanaCodigo />
      </div>

      {/* Tecnologías */}
      <div className="relative mx-auto mt-16 max-w-6xl px-4 md:px-6">
        <p className="mb-4 text-center text-xs font-medium tracking-widest text-slate-400 uppercase">
          Tecnologías con las que trabajamos
        </p>
        <ul className="flex flex-wrap justify-center gap-x-8 gap-y-3">
          {tecnologias.map((tec) => (
            <li key={tec} className="font-[family-name:var(--font-heading)] text-lg font-semibold text-slate-400/80">
              {tec}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
