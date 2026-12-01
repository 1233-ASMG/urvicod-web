import { ArrowUpRight, Car, ExternalLink, Smartphone, Wrench } from 'lucide-react'
import { Reveal } from '@/components/reveal'
import { SeccionEncabezado } from '@/components/seccion-encabezado'
import { siteConfig, urlPlayStoreServiciosTecnicos } from '@/lib/site-config'

/**
 * Proyectos reales del portafolio de Aaron (fundador de URVICOD).
 * Se presentan con transparencia: son trabajo del desarrollador detrás de la marca.
 */
const proyectos = [
  {
    icono: Wrench,
    nombre: 'MR SmartService',
    tipo: 'Sitio web comercial + sistema',
    descripcion:
      'Presencia web y gestión para un servicio técnico: presentación de servicios, contacto directo con clientes y organización del trabajo diario.',
    tecnologias: ['Next.js', 'React', 'TypeScript'],
  },
  {
    icono: Car,
    nombre: 'MR SmartParking',
    tipo: 'Software a la medida',
    descripcion:
      'Sistema de parqueadero para controlar entradas y salidas de vehículos, tarifas y operación diaria de forma ordenada y sin papel.',
    tecnologias: ['Java', 'Spring Boot', 'PostgreSQL'],
  },
]

const appDestacada = siteConfig.apps.serviciosTecnicos

export function Proyectos() {
  const urlPlayStore = urlPlayStoreServiciosTecnicos()

  return (
    <section id="proyectos" className="scroll-mt-20 border-y border-white/10 bg-white/[0.02] py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <SeccionEncabezado
          etiqueta="Proyectos"
          titulo="Trabajo real, no promesas"
          descripcion="URVICOD es el estudio de Aaron Motta, desarrollador de software de Villavicencio. Estos son proyectos reales de su portafolio."
        />

        {/* App de servicios técnicos: producto destacado con CTAs web + Play Store */}
        <Reveal className="mt-14">
          <article className="flex flex-col gap-6 rounded-2xl border border-sky-400/30 bg-[oklch(0.2_0.045_262)] p-6 md:flex-row md:items-center md:gap-10 md:p-8">
            <div className="flex flex-1 flex-col gap-4">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-xl bg-sky-400/10 text-sky-400">
                  <Smartphone className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-lg font-semibold">{appDestacada.nombre}</h3>
                  <p className="text-xs tracking-wide text-sky-300 uppercase">{appDestacada.tipo}</p>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-slate-300">
                App para pedidos de reparación: computadoras, lavadoras, neveras, estufas y electricistas.
                Conecta clientes con técnicos verificados cercanos para solicitar, coordinar y resolver el servicio.
              </p>
              <ul className="flex flex-wrap gap-2" aria-label="Tecnologías usadas">
                {['Flutter', 'Supabase', 'Web + móvil'].map((tec) => (
                  <li key={tec} className="rounded-full border border-white/15 px-3 py-1 text-xs text-slate-300">
                    {tec}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex shrink-0 flex-col gap-3 sm:flex-row md:flex-col">
              <a
                href={appDestacada.urlWeb}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-105"
              >
                Conocer la app en la web
                <ExternalLink className="size-4" aria-hidden="true" />
              </a>
              <a
                href={urlPlayStore}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-white/10"
              >
                Descargar en Play Store
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </div>
          </article>
        </Reveal>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {proyectos.map((proyecto, i) => (
            <Reveal key={proyecto.nombre} delay={i * 120}>
              <article className="flex h-full flex-col gap-4 rounded-2xl border border-white/10 bg-[oklch(0.2_0.045_262)] p-6 md:p-8">
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-sky-400/10 text-sky-400">
                    <proyecto.icono className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold">{proyecto.nombre}</h3>
                    <p className="text-xs tracking-wide text-sky-300 uppercase">{proyecto.tipo}</p>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-slate-300">{proyecto.descripcion}</p>
                <ul className="mt-auto flex flex-wrap gap-2 pt-2" aria-label="Tecnologías usadas">
                  {proyecto.tecnologias.map((tec) => (
                    <li key={tec} className="rounded-full border border-white/15 px-3 py-1 text-xs text-slate-300">
                      {tec}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-8 text-center">
          <a
            href={siteConfig.portafolio}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-sky-300 underline-offset-4 hover:underline"
          >
            Ver portafolio completo de Aaron
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  )
}
