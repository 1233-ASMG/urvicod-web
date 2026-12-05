import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Calculator, Car, Smartphone, Wrench } from 'lucide-react'
import { Reveal } from '@/components/reveal'
import { siteConfig } from '@/lib/site-config'

/**
 * Resumen breve de proyectos para el INICIO.
 * La versión completa (proyectos + presentación de Aaron) vive en /proyectos,
 * para que la página principal sea corta y directa en celular.
 */
const resumen = [
  {
    icono: Smartphone,
    nombre: siteConfig.apps.serviciosTecnicos.nombre,
    texto: 'App de pedidos de reparación: computadoras, lavadoras, neveras, estufas y electricistas.',
  },
  {
    icono: Calculator,
    nombre: siteConfig.apps.dalmatianCount.nombre,
    texto: 'Contabilidad de escritorio para empresas (offline). No es factura electrónica.',
  },
  {
    icono: Wrench,
    nombre: 'MR SmartService',
    texto: 'Sitio comercial y gestión para un servicio técnico en Villavicencio.',
  },
  {
    icono: Car,
    nombre: siteConfig.apps.smartParking.nombre,
    texto: 'Sistema de parqueadero de escritorio para entradas, salidas y tarifas sin papel.',
  },
]

export function ResumenProyectos() {
  return (
    <section aria-labelledby="titulo-resumen-proyectos" className="border-y border-white/10 bg-white/[0.02] py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-widest text-sky-400 uppercase">Proyectos</p>
            <h2 id="titulo-resumen-proyectos" className="mt-3 text-3xl font-bold tracking-tight text-balance">
              Trabajo real detrás de URVICOD
            </h2>
            <p className="mt-3 leading-relaxed text-slate-300">
              Conoce los proyectos ya construidos y a la persona con la que vas a trabajar.
            </p>
          </div>
          <Link
            href="/proyectos"
            className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-sky-400/50 px-5 py-2.5 text-sm font-semibold text-sky-200 transition-colors hover:bg-sky-500 hover:text-white"
          >
            Ver proyectos y presentación
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {resumen.map((proyecto, i) => (
            <Reveal key={proyecto.nombre} delay={i * 100}>
              <Link
                href="/proyectos"
                className="group flex h-full items-start gap-4 rounded-2xl border border-white/10 bg-[oklch(0.2_0.045_262)] p-6 transition-colors hover:border-sky-400/50"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-sky-400/10 text-sky-400">
                  <proyecto.icono className="size-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="flex items-center gap-1.5 font-semibold">
                    {proyecto.nombre}
                    <ArrowUpRight className="size-4 text-sky-300 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-slate-300">{proyecto.texto}</span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
