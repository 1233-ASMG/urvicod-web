import { Bot, Check, Code2, Globe, LifeBuoy, QrCode, Workflow } from 'lucide-react'
import { Reveal } from '@/components/reveal'
import { SeccionEncabezado } from '@/components/seccion-encabezado'

/** Servicios principales de URVICOD alineados con el catálogo de precios. */
const servicios = [
  {
    icono: Globe,
    titulo: 'Páginas web',
    descripcion: 'Sitios rápidos, modernos y listos para aparecer en Google.',
    puntos: ['Landing pages y sitios informativos', 'Catálogos y menús con QR', '100% responsive (celular y PC)'],
    desde: 'desde $230.000',
  },
  {
    icono: Code2,
    titulo: 'Software a la medida',
    descripcion: 'Sistemas diseñados exactamente para los procesos de tu empresa.',
    puntos: ['Inventarios, ventas y parqueaderos', 'Paneles administrativos', 'Integraciones con APIs'],
    desde: 'cotización según alcance',
  },
  {
    icono: Bot,
    titulo: 'Chatbots',
    descripcion: 'Asistentes que responden a tus clientes 24/7 y te pasan los interesados a WhatsApp.',
    puntos: ['Chatbot de preguntas frecuentes (sin IA)', 'Chat web con IA y WhatsApp oficial', 'Entrenados con tu información'],
    desde: 'desde $350.000',
  },
  {
    icono: Workflow,
    titulo: 'Automatizaciones',
    descripcion: 'Conectamos tus aplicaciones para eliminar tareas repetitivas.',
    puntos: ['Flujos entre 2–3 aplicaciones', 'Registro de errores', 'Documentación incluida'],
    desde: 'desde $400.000',
  },
  {
    icono: QrCode,
    titulo: 'Catálogos y menús QR',
    descripcion: 'Tus productos en el celular de tu cliente, sin imprimir.',
    puntos: ['Pedidos por WhatsApp', 'QR descargable para mesas o local', 'Actualiza precios cuando quieras*'],
    desde: 'desde $230.000',
  },
  {
    icono: LifeBuoy,
    titulo: 'Soporte y mantenimiento',
    descripcion: 'Acompañamiento continuo para que tu solución siempre funcione.',
    puntos: ['Actualizaciones y revisiones', 'Cambios pequeños de contenido', 'Nunca "ilimitado": horas claras al mes'],
    desde: 'desde $100.000/mes',
  },
]

export function Servicios() {
  return (
    <section id="servicios" className="scroll-mt-20 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <SeccionEncabezado
          etiqueta="Servicios"
          titulo="Todo lo que tu negocio necesita en el mundo digital"
          descripcion="Desde tu primera página web hasta un sistema completo. Precios en pesos colombianos, sin sorpresas."
        />

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {servicios.map((servicio, i) => (
            <Reveal key={servicio.titulo} delay={(i % 3) * 100}>
              <article className="group flex h-full flex-col gap-4 rounded-2xl border border-white/10 bg-[oklch(0.2_0.045_262)] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-sky-400/50">
                <div className="flex size-12 items-center justify-center rounded-xl bg-sky-400/10 text-sky-400 transition-colors group-hover:bg-sky-500 group-hover:text-white">
                  <servicio.icono className="size-6" aria-hidden="true" />
                </div>
                <h3 className="text-xl font-semibold">{servicio.titulo}</h3>
                <p className="text-sm leading-relaxed text-slate-300">{servicio.descripcion}</p>
                <ul className="flex flex-col gap-2">
                  {servicio.puntos.map((punto) => (
                    <li key={punto} className="flex items-start gap-2 text-sm">
                      <Check className="mt-0.5 size-4 shrink-0 text-sky-400" aria-hidden="true" />
                      {punto}
                    </li>
                  ))}
                </ul>
                <p className="mt-auto pt-2 text-sm font-semibold text-sky-300">{servicio.desde}</p>
              </article>
            </Reveal>
          ))}
        </div>
        <p className="mt-6 text-center text-xs text-slate-400">* Actualización de precios según plan de mantenimiento contratado.</p>
      </div>
    </section>
  )
}
