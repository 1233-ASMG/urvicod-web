import { CalendarCheck, FileText, Rocket, MessagesSquare, MapPin, Wifi } from 'lucide-react'
import { Reveal } from '@/components/reveal'
import { SeccionEncabezado } from '@/components/seccion-encabezado'
import { siteConfig } from '@/lib/site-config'

/** Proceso de trabajo en 4 pasos claros (genera confianza y reduce fricción de venta). */
const pasos = [
  {
    icono: MessagesSquare,
    titulo: '1. Conversemos',
    descripcion: 'Reunión o llamada gratuita para entender tu negocio y tu idea. Sin compromiso.',
  },
  {
    icono: FileText,
    titulo: '2. Cotización clara',
    descripcion: 'Propuesta escrita con alcance, tiempos y precio en pesos. Válida por 15 días, anticipo del 50%.',
  },
  {
    icono: CalendarCheck,
    titulo: '3. Desarrollo por etapas',
    descripcion: 'Ves avances reales y pides ajustes en 2 rondas de cambios incluidas.',
  },
  {
    icono: Rocket,
    titulo: '4. Entrega y soporte',
    descripcion: 'Publicación, capacitación breve y garantía de 15 días. El código y el dominio quedan a tu nombre.',
  },
]

export function Proceso() {
  return (
    <section id="proceso" className="scroll-mt-20 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <SeccionEncabezado etiqueta="Proceso" titulo="Así de simple trabajamos" descripcion="Sin tecnicismos, sin letra pequeña y pagando por avances que puedes ver." />

        <ol className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pasos.map((paso, i) => (
            <Reveal key={paso.titulo} delay={i * 100}>
              <li className="flex h-full flex-col gap-3 rounded-2xl border border-white/10 bg-[oklch(0.2_0.045_262)] p-6">
                <paso.icono className="size-7 text-sky-400" aria-hidden="true" />
                <h3 className="font-semibold">{paso.titulo}</h3>
                <p className="text-sm leading-relaxed text-slate-300">{paso.descripcion}</p>
              </li>
            </Reveal>
          ))}
        </ol>

        {/* Cobertura geográfica honesta: solo las ciudades confirmadas */}
        <Reveal className="mt-10">
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-sky-400/30 bg-sky-400/5 px-6 py-8 text-center">
            <h3 className="inline-flex items-center gap-2 text-lg font-semibold">
              <MapPin className="size-5 text-sky-400" aria-hidden="true" />
              Cobertura de atención
            </h3>
            <ul className="flex flex-wrap justify-center gap-2">
              {siteConfig.ciudades.map((ciudad) => (
                <li key={ciudad} className="rounded-full bg-sky-500/15 px-4 py-1.5 text-sm font-medium text-sky-200">
                  {ciudad}
                </li>
              ))}
            </ul>
            <p className="inline-flex items-center gap-2 text-sm text-slate-300">
              <Wifi className="size-4 text-sky-400" aria-hidden="true" />
              Y atención remota para proyectos web y software en el resto del país.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
