import Image from 'next/image'
import { ArrowUpRight, BriefcaseBusiness, Code2, GraduationCap, Handshake, MapPin } from 'lucide-react'
import { Reveal } from '@/components/reveal'
import { enlaceWhatsApp, siteConfig } from '@/lib/site-config'

/**
 * Presentación profesional breve de Aaron Motta, persona detrás de URVICOD.
 * Solo datos profesionales públicos tomados de su portafolio:
 * nada de información personal ni privada.
 */
const credenciales = [
  {
    icono: GraduationCap,
    titulo: 'Ingeniería Informática en formación',
    texto: 'Corporación Universitaria Autónoma de Nariño (AUNAR), Villavicencio.',
  },
  {
    icono: BriefcaseBusiness,
    titulo: 'Experiencia práctica',
    texto: 'Desarrollo web y soporte técnico a clientes desde 2025.',
  },
  {
    icono: Code2,
    titulo: 'Stack de trabajo',
    texto: 'JavaScript, TypeScript, Python y Java; React, Next.js, NestJS, Flask y Spring Boot; PostgreSQL, MySQL y APIs REST.',
  },
  {
    icono: Handshake,
    titulo: 'Trato directo',
    texto: 'Hablas con quien diseña y programa tu proyecto, sin intermediarios ni call centers.',
  },
]

const habilidades = ['Páginas web', 'Software a la medida', 'Chatbots', 'Automatización', 'Git/GitHub', 'Soporte técnico']

export function Presentacion() {
  return (
    <section id="presentacion" className="scroll-mt-20 py-20 md:py-28" aria-labelledby="titulo-presentacion">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
          {/* Fotografía profesional pública del portafolio */}
          <Reveal>
            <figure className="mx-auto max-w-sm lg:max-w-none">
              <div className="relative overflow-hidden rounded-3xl border border-sky-400/30 bg-sky-400/5 p-3">
                <Image
                  src="/aaron-motta.png"
                  alt="Retrato profesional de Aaron Motta, desarrollador de software y fundador de URVICOD"
                  width={460}
                  height={460}
                  className="aspect-square w-full rounded-[1.35rem] object-cover object-top"
                  sizes="(max-width: 1024px) 90vw, 40vw"
                />
                <figcaption className="flex items-center justify-between gap-3 px-2 pt-4 pb-2">
                  <span>
                    <span className="block font-[family-name:var(--font-heading)] text-lg font-bold">Aaron Motta</span>
                    <span className="text-sm text-slate-300">Fundador y desarrollador · URVICOD</span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-slate-300">
                    <MapPin className="size-4 text-sky-400" aria-hidden="true" />
                    Villavicencio
                  </span>
                </figcaption>
              </div>
            </figure>
          </Reveal>

          <Reveal delay={120}>
            <div>
              <p className="text-xs font-semibold tracking-widest text-sky-400 uppercase">Presentación</p>
              <h2 id="titulo-presentacion" className="mt-3 text-3xl font-bold tracking-tight text-balance md:text-4xl">
                Con quién vas a hablar
              </h2>
              <div className="mt-5 space-y-4 leading-relaxed text-slate-300">
                <p>
                  Soy <strong className="text-white">Aaron Motta</strong>, desarrollador de software e ingeniero informático
                  en formación. Desde URVICOD ayudo a micro y pequeñas empresas a tener presencia digital y herramientas
                  hechas a su medida, con precios claros y acompañamiento cercano.
                </p>
                <p>
                  Mi enfoque es práctico: entender primero tu negocio, proponerte solo lo que necesitas y entregar soluciones
                  que puedas usar desde el primer día. Sin lenguaje complicado y sin venderte funciones innecesarias.
                </p>
              </div>

              <ul className="mt-7 grid gap-4 sm:grid-cols-2" aria-label="Credenciales profesionales">
                {credenciales.map((item) => (
                  <li key={item.titulo} className="rounded-2xl border border-white/10 bg-[oklch(0.2_0.045_262)] p-4">
                    <item.icono className="size-5 text-sky-400" aria-hidden="true" />
                    <h3 className="mt-3 text-sm font-semibold text-white">{item.titulo}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-300">{item.texto}</p>
                  </li>
                ))}
              </ul>

              <ul className="mt-6 flex flex-wrap gap-2" aria-label="Áreas de trabajo">
                {habilidades.map((habilidad) => (
                  <li key={habilidad} className="rounded-full border border-sky-400/30 bg-sky-400/5 px-3 py-1.5 text-xs font-medium text-sky-100">
                    {habilidad}
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href={siteConfig.portafolio}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.02]"
                >
                  Ver mi portafolio
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
                <a
                  href={enlaceWhatsApp('Hola Aaron, vi tu presentación en URVICOD y quiero hablar de mi proyecto.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-white/10"
                >
                  Hablar con Aaron
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
