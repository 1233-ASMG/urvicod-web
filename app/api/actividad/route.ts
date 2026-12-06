import { after } from 'next/server'
import { registrarVisita } from '@/lib/registro-servidor'
import { describirNavegador, esBot, ipDelVisitante, ubicacionDelVisitante } from '@/lib/visitante'

export const dynamic = 'force-dynamic'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
const TIPOS = new Set(['inicio', 'pagina', 'ping'])
const TAMANO_MAXIMO = 1024

/** Solo se aceptan avisos enviados por la propia web (no desde otro sitio ni desde scripts). */
function mismoOrigen(request: Request): boolean {
  if (request.headers.get('sec-fetch-site') === 'same-origin') return true
  const origen = request.headers.get('origin')
  if (!origen) return false
  try {
    return new URL(origen).host === new URL(request.url).host
  } catch {
    return false
  }
}

function texto(valor: unknown, largo: number): string | undefined {
  return typeof valor === 'string' && valor.trim() ? valor.trim().slice(0, largo) : undefined
}

/**
 * Recibe los avisos del componente RegistroActividad: 'inicio' al abrir la web, 'pagina' al cambiar
 * de página y 'ping' cada cierto tiempo mientras la pestaña está visible (así se calcula la duración).
 * Siempre responde 204 enseguida; el guardado en Supabase ocurre después (after).
 */
export async function POST(request: Request) {
  const vacio = new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } })
  try {
    const userAgent = request.headers.get('user-agent')
    const ip = ipDelVisitante(request.headers)
    if (!mismoOrigen(request) || esBot(userAgent) || !ip) return vacio

    const cuerpoTexto = await request.text()
    if (cuerpoTexto.length > TAMANO_MAXIMO) return vacio
    const raw = JSON.parse(cuerpoTexto) as Record<string, unknown>

    const id = String(raw.id ?? '')
    const tipo = String(raw.tipo ?? '') as 'inicio' | 'pagina' | 'ping'
    const ruta = texto(raw.ruta, 200) ?? '/'
    if (!UUID.test(id) || !TIPOS.has(tipo) || !ruta.startsWith('/')) return vacio

    const datos =
      tipo === 'inicio'
        ? {
            ...ubicacionDelVisitante(request.headers),
            ...describirNavegador(userAgent ?? ''),
            idioma: texto(raw.idioma, 20),
            pantalla: texto(raw.pantalla, 20),
            referente: texto(raw.referente, 200),
          }
        : {}

    after(() => registrarVisita(id, tipo, ip, ruta, datos))
  } catch {
    // Cuerpo mal formado: se ignora sin dar detalles.
  }
  return vacio
}
