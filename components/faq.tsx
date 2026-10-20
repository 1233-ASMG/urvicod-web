import { ChevronDown } from 'lucide-react'
import { Reveal } from '@/components/reveal'
import { SeccionEncabezado } from '@/components/seccion-encabezado'
import { siteConfig } from '@/lib/site-config'

/** Preguntas frecuentes. Usa <details> nativo: accesible y sin JavaScript. */
const preguntas = [
  {
    pregunta: '¿Cuánto tiempo tarda mi proyecto?',
    respuesta:
      'Una landing page toma 1–2 semanas y un sitio informativo 2–3 semanas. Un software a la medida o chatbot avanzado, de 4 a 8 semanas según el alcance. Recibes el cronograma por escrito en tu cotización.',
  },
  {
    pregunta: '¿Cómo son los pagos?',
    respuesta:
      '50% de anticipo para iniciar y 50% contra entrega, antes de la publicación final. En proyectos largos podemos acordar pagos por hitos (40/30/30). Nunca pagas por adelantado el 100%.',
  },
  {
    pregunta: '¿El dominio, la página y el código quedan a mi nombre?',
    respuesta:
      'Sí. Todo queda a nombre de tu negocio: dominio, hosting, código y accesos. Si un día trabajas con otro proveedor, te llevas todo. Sin ataduras.',
  },
  {
    pregunta: '¿Qué NO está incluido en los precios?',
    respuesta:
      'Dominio (aprox. $60.000–$120.000/año), hosting cuando aplica, correo corporativo, consumos de IA o tarifas de WhatsApp/Meta. Siempre te lo informamos antes, con el precio real del proveedor y a tu nombre.',
  },
  {
    pregunta: '¿Atienden fuera de Villavicencio?',
    respuesta: `Atendemos presencialmente en ${siteConfig.ciudades.join(', ')} y de forma remota proyectos web y de software para el resto de Colombia.`,
  },
  {
    pregunta: '¿Ofrecen soporte después de la entrega?',
    respuesta:
      'Sí. Incluye garantía de 15 días para corregir defectos y planes de mantenimiento desde $100.000/mes con horas claras (nada de "soporte ilimitado" que no se cumple).',
  },
  {
    pregunta: '¿El chatbot de esta página es con inteligencia artificial?',
    respuesta:
      'No, y te lo decimos con transparencia: es un asistente por reglas, sin costo, que responde lo esencial y te conecta con un humano por WhatsApp. Si quieres uno con IA para tu negocio, también lo desarrollamos.',
  },
]

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-20 py-20 md:py-28">
      <div className="mx-auto max-w-3xl px-4 md:px-6">
        <SeccionEncabezado etiqueta="FAQ" titulo="Preguntas frecuentes" />
        <div className="mt-12 flex flex-col gap-3">
          {preguntas.map((item, i) => (
            <Reveal key={item.pregunta} delay={i * 50}>
              <details className="group rounded-xl border border-white/10 bg-[oklch(0.2_0.045_262)] px-5 open:border-sky-400/40">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-medium [&::-webkit-details-marker]:hidden">
                  {item.pregunta}
                  <ChevronDown className="size-5 shrink-0 text-slate-400 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="pb-5 leading-relaxed text-slate-300">{item.respuesta}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
