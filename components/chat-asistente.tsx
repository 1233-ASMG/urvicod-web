'use client'

import { useEffect, useRef, useState } from 'react'
import { Bot, MessageSquare, Send, UserRound, X } from 'lucide-react'
import { enlaceWhatsApp, siteConfig } from '@/lib/site-config'

/**
 * Asistente URVICOD — Fase 1 SIN COSTO (100% frontend, por reglas).
 * - No usa IA ni APIs pagas: responde por palabras clave y botones guiados.
 * - No guarda ni envía datos a ningún servidor: todo ocurre en el navegador.
 * - Si no entiende, deriva a un humano por WhatsApp.
 * Fase 2 (futura): conectar una API de IA con límites y clave en el servidor.
 */
interface Mensaje {
  rol: 'asistente' | 'usuario'
  texto: string
}

interface Regla {
  claves: string[]
  respuesta: string
}

const reglas: Regla[] = [
  {
    claves: ['precio', 'cuesta', 'cuánto', 'cuanto', 'vale', 'costo', 'cotiz'],
    respuesta:
      'Nuestros precios base: Landing desde $650.000, Sitio informativo desde $950.000, Catálogo QR $280.000, Menú QR $230.000 y Chatbot FAQ $350.000 COP. En la sección "Cotizar" calculas tu estimado en 1 minuto y lo envías por WhatsApp.',
  },
  {
    claves: ['web', 'página', 'pagina', 'landing', 'sitio'],
    respuesta:
      'Creamos páginas rápidas y responsive: landing pages, sitios informativos de hasta 8 páginas, catálogos y menús con QR. Todas incluyen SEO técnico básico y botón de WhatsApp.',
  },
  {
    claves: ['chatbot', 'bot', 'ia', 'inteligencia', 'whatsapp'],
    respuesta:
      'Tenemos tres niveles: Chatbot de preguntas frecuentes desde $350.000 (sin IA, como yo), Chat web con IA desde $750.000 y WhatsApp oficial desde $1.100.000. Los consumos de IA/Meta se pagan aparte y a tu nombre.',
  },
  {
    claves: ['software', 'sistema', 'inventario', 'parqueadero', 'programa', 'app'],
    respuesta:
      'Desarrollamos software a la medida: inventarios, ventas, parqueaderos, paneles administrativos e integraciones. El precio depende del alcance; primero hacemos una cotización formal gratuita.',
  },
  {
    claves: ['tiempo', 'tarda', 'demora', 'plazo', 'semana'],
    respuesta:
      'Tiempos típicos: landing 1–2 semanas, sitio informativo 2–3 semanas, software o chatbot avanzado 4–8 semanas. El cronograma exacto va por escrito en tu cotización.',
  },
  {
    claves: ['pago', 'pagar', 'anticipo', 'cuota'],
    respuesta:
      'Trabajamos con 50% de anticipo para iniciar y 50% contra entrega. En proyectos largos se pueden pactar pagos por hitos. Nunca debes pagar el 100% por adelantado.',
  },
  {
    claves: ['ciudad', 'donde', 'dónde', 'ubic', 'villavicencio', 'bogotá', 'bogota', 'acacías', 'acacias'],
    respuesta: `Atendemos en ${siteConfig.ciudades.join(', ')} y de forma remota para el resto de Colombia. Nuestro WhatsApp es ${siteConfig.telefonoVisible}.`,
  },
  {
    claves: ['humano', 'persona', 'asesor', 'hablar', 'contacto', 'teléfono', 'telefono', 'correo'],
    respuesta: `Claro, te conecto con un humano: WhatsApp ${siteConfig.telefonoVisible} o correo ${siteConfig.correo}. También puedes usar el botón verde dentro de este chat.`,
  },
  {
    claves: ['hola', 'buenas', 'buenos'],
    respuesta: '¡Hola! Bienvenido a URVICOD. Puedo contarte sobre servicios, precios, tiempos y proceso. ¿Qué te gustaría saber?',
  },
  {
    claves: ['gracias'],
    respuesta: '¡Con gusto! Si quieres, prueba el cotizador o escríbenos por WhatsApp para una asesoría gratuita y sin compromiso.',
  },
]

const respuestaPorDefecto =
  'Puedo ayudarte con servicios, precios, tiempos, pagos y cobertura. Si tu pregunta es muy específica, un humano te atiende por WhatsApp sin costo.'

const sugerencias = ['¿Cuánto cuesta una página web?', '¿Qué chatbots ofrecen?', '¿Cómo son los pagos?', 'Hablar con un humano']

function responder(textoUsuario: string): string {
  const texto = textoUsuario.toLowerCase()
  return reglas.find((regla) => regla.claves.some((clave) => texto.includes(clave)))?.respuesta ?? respuestaPorDefecto
}

export function ChatAsistente() {
  const [abierto, setAbierto] = useState(false)
  const [entrada, setEntrada] = useState('')
  const [mensajes, setMensajes] = useState<Mensaje[]>([
    { rol: 'asistente', texto: '¡Hola! Soy el asistente de URVICOD. Respondo preguntas frecuentes y te ayudo a cotizar. ¿En qué te ayudo?' },
  ])
  const listaRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    listaRef.current?.scrollTo({ top: listaRef.current.scrollHeight, behavior: 'smooth' })
  }, [mensajes, abierto])

  const enviar = (textoCrudo: string) => {
    const texto = textoCrudo.trim().slice(0, 300)
    if (!texto) return
    setMensajes((previo) => [...previo, { rol: 'usuario', texto }, { rol: 'asistente', texto: responder(texto) }])
    setEntrada('')
  }

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 md:right-6 md:bottom-6">
      {abierto && (
        <div
          role="dialog"
          aria-label="Asistente virtual de URVICOD"
          className="flex h-[32rem] max-h-[calc(100dvh-7rem)] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-white/15 bg-[oklch(0.2_0.045_262)] shadow-2xl"
        >
          <div className="flex items-center gap-3 border-b border-white/10 bg-sky-400/10 px-4 py-3">
            <span className="flex size-9 items-center justify-center rounded-full bg-sky-500 text-white">
              <Bot className="size-5" aria-hidden="true" />
            </span>
            <div className="flex-1">
              <p className="text-sm font-semibold">Asistente URVICOD</p>
              <p className="flex items-center gap-1.5 text-xs text-slate-400">
                <span className="size-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                En línea · respuestas frecuentes
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAbierto(false)}
              className="rounded-md p-1.5 text-slate-300 hover:bg-white/10"
              aria-label="Cerrar asistente"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div ref={listaRef} className="flex flex-1 flex-col gap-3 overflow-y-auto p-4" aria-live="polite">
            {mensajes.map((mensaje, i) => (
              <div
                key={i}
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                  mensaje.rol === 'usuario'
                    ? 'self-end rounded-tr-sm bg-sky-500 text-white'
                    : 'self-start rounded-tl-sm bg-white/10'
                }`}
              >
                {mensaje.texto}
              </div>
            ))}

            {mensajes.length <= 1 && (
              <div className="flex flex-wrap gap-2">
                {sugerencias.map((sugerencia) => (
                  <button
                    key={sugerencia}
                    type="button"
                    onClick={() => enviar(sugerencia)}
                    className="min-h-10 rounded-full border border-sky-400/40 px-3 py-2 text-xs text-sky-200 hover:bg-sky-400/10"
                  >
                    {sugerencia}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-white/10 p-3">
            <a
              href={enlaceWhatsApp('Hola URVICOD, vengo del asistente de la página y quiero hablar con un humano.')}
              target="_blank"
              rel="noopener noreferrer"
              className="mb-2 flex items-center justify-center gap-2 rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-white"
            >
              <UserRound className="size-4" aria-hidden="true" />
              Hablar con un humano por WhatsApp
            </a>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                enviar(entrada)
              }}
              className="flex items-center gap-2"
            >
              <label htmlFor="chat-entrada" className="sr-only">
                Escribe tu pregunta
              </label>
              <input
                id="chat-entrada"
                value={entrada}
                onChange={(e) => setEntrada(e.target.value)}
                maxLength={300}
                placeholder="Escribe tu pregunta…"
                className="flex-1 rounded-full border border-white/15 bg-transparent px-4 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              />
              <button
                type="submit"
                disabled={!entrada.trim()}
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sky-500 text-white disabled:opacity-50"
                aria-label="Enviar mensaje"
              >
                <Send className="size-4" aria-hidden="true" />
              </button>
            </form>
            <p className="mt-2 text-center text-[11px] text-slate-500">
              Asistente automático sin IA. No guardamos tus mensajes.
            </p>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setAbierto((valor) => !valor)}
        aria-expanded={abierto}
        aria-label={abierto ? 'Cerrar asistente virtual' : 'Abrir asistente virtual'}
        className="flex size-14 items-center justify-center rounded-full bg-sky-500 text-white shadow-lg shadow-sky-500/30 transition-transform hover:scale-110"
      >
        {abierto ? <X className="size-6" aria-hidden="true" /> : <MessageSquare className="size-6" aria-hidden="true" />}
      </button>
    </div>
  )
}
