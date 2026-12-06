import { ArrowUpRight, Calculator, Car, Download, ExternalLink, Smartphone, Wrench } from 'lucide-react'
import { Reveal } from '@/components/reveal'
import { SeccionEncabezado } from '@/components/seccion-encabezado'
import { SolicitudLicenciaWhatsApp } from '@/components/solicitud-licencia-whatsapp'
import {
  siteConfig,
  urlInstaladorDalmatianCount,
  urlInstaladorSmartParking,
  urlPlayStoreServiciosTecnicos,
} from '@/lib/site-config'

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
]

const appServicios = siteConfig.apps.serviciosTecnicos
const appDalmatian = siteConfig.apps.dalmatianCount
const appSmartParking = siteConfig.apps.smartParking

export function Proyectos() {
  const urlPlayStore = urlPlayStoreServiciosTecnicos()
  const urlInstalador = urlInstaladorDalmatianCount()
  const instaladorDisponible = urlInstalador.length > 0
  const urlInstaladorParking = urlInstaladorSmartParking()
  const instaladorParkingDisponible = urlInstaladorParking.length > 0

  return (
    <section id="proyectos" className="scroll-mt-20 border-y border-white/10 bg-white/[0.02] py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <SeccionEncabezado
          etiqueta="Proyectos"
          titulo="Trabajo real, no promesas"
          descripcion="URVICOD es el estudio de Aaron Motta, desarrollador de software de Villavicencio. Estos son proyectos reales de su portafolio."
        />

        <div className="mt-14 grid gap-5">
          {/* App de servicios técnicos: CTAs web + Play Store */}
          <Reveal>
            <article className="flex flex-col gap-6 rounded-2xl border border-sky-400/30 bg-[oklch(0.2_0.045_262)] p-6 md:flex-row md:items-center md:gap-10 md:p-8">
              <div className="flex flex-1 flex-col gap-4">
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-sky-400/10 text-sky-400">
                    <Smartphone className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold">{appServicios.nombre}</h3>
                    <p className="text-xs tracking-wide text-sky-300 uppercase">{appServicios.tipo}</p>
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
                  href={appServicios.urlWeb}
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

          {/* DalmatianCount MYR: contabilidad de escritorio + instalador + solicitud de licencia */}
          <Reveal delay={100}>
            <article className="flex flex-col gap-6 rounded-2xl border border-sky-400/30 bg-[oklch(0.2_0.045_262)] p-6 md:p-8">
              <div className="flex flex-col gap-6 md:flex-row md:items-center md:gap-10">
                <div className="flex flex-1 flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-sky-400/10 text-sky-400">
                      <Calculator className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-lg font-semibold">{appDalmatian.nombre}</h3>
                      <p className="text-xs tracking-wide text-sky-300 uppercase">{appDalmatian.tipo}</p>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-300">
                    Software de contabilidad de escritorio para empresas: trabajo offline en el PC, pensado para
                    llevar la contabilidad del negocio. No es factura electrónica.
                  </p>
                  <ul className="flex flex-wrap gap-2" aria-label="Tecnologías usadas">
                    {['Electron', 'Escritorio', 'Windows'].map((tec) => (
                      <li key={tec} className="rounded-full border border-white/15 px-3 py-1 text-xs text-slate-300">
                        {tec}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex shrink-0 flex-col gap-3 sm:flex-row md:flex-col">
                  {instaladorDisponible ? (
                    <a
                      href="/descargar/dalmatiancount"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-105"
                    >
                      Descargar instalador
                      <Download className="size-4" aria-hidden="true" />
                    </a>
                  ) : (
                    <span
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-dashed border-white/25 px-5 py-2.5 text-sm font-semibold text-slate-400"
                      title="Cuando haya instalador, define NEXT_PUBLIC_DALMATIAN_INSTALLER_URL o apps.dalmatianCount.urlInstalador"
                    >
                      Descargar instalador (próximamente)
                      <Download className="size-4" aria-hidden="true" />
                    </span>
                  )}
                </div>
              </div>

              <div className="border-t border-white/10 pt-5">
                <SolicitudLicenciaWhatsApp producto="dalmata" />
              </div>
            </article>
          </Reveal>

          {/* SmartParking: parqueadero de escritorio + instalador + solicitud de licencia */}
          <Reveal delay={150}>
            <article className="flex flex-col gap-6 rounded-2xl border border-sky-400/30 bg-[oklch(0.2_0.045_262)] p-6 md:p-8">
              <div className="flex flex-col gap-6 md:flex-row md:items-center md:gap-10">
                <div className="flex flex-1 flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-sky-400/10 text-sky-400">
                      <Car className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-lg font-semibold">{appSmartParking.nombre}</h3>
                      <p className="text-xs tracking-wide text-sky-300 uppercase">{appSmartParking.tipo}</p>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-300">
                    Sistema de parqueadero de escritorio para controlar entradas y salidas de vehículos, tarifas y
                    operación diaria de forma ordenada y sin papel.
                  </p>
                  <ul className="flex flex-wrap gap-2" aria-label="Tecnologías usadas">
                    {['Electron', 'Escritorio', 'Windows'].map((tec) => (
                      <li key={tec} className="rounded-full border border-white/15 px-3 py-1 text-xs text-slate-300">
                        {tec}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex shrink-0 flex-col gap-3 sm:flex-row md:flex-col">
                  {instaladorParkingDisponible ? (
                    <a
                      href="/descargar/smartparking"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-105"
                    >
                      Descargar instalador
                      <Download className="size-4" aria-hidden="true" />
                    </a>
                  ) : (
                    <span
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-dashed border-white/25 px-5 py-2.5 text-sm font-semibold text-slate-400"
                      title="Cuando haya instalador, define NEXT_PUBLIC_SMARTPARKING_INSTALLER_URL o apps.smartParking.urlInstalador"
                    >
                      Descargar instalador (próximamente)
                      <Download className="size-4" aria-hidden="true" />
                    </span>
                  )}
                </div>
              </div>

              <div className="border-t border-white/10 pt-5">
                <SolicitudLicenciaWhatsApp producto="smartparking" />
              </div>
            </article>
          </Reveal>
        </div>

        <div className="mt-5 grid gap-5 md:max-w-xl">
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
