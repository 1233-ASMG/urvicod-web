/**
 * Llamadas del servidor web a las funciones api_* de Supabase para visitas, bloqueos y descargas.
 *
 * Seguridad: se usa el mismo secreto que la activación en línea (LICENCIAS_API_SECRETO).
 * Vive solo en Vercel (cifrado); en Supabase solo está su hash SHA-256. Sin secreto, todo
 * esto se desactiva en silencio y la web sigue funcionando igual.
 *
 * Se usa fetch directo a la API REST de Supabase (en vez de supabase-js) para poder poner un
 * tiempo máximo: si Supabase tarda, la página del visitante no espera.
 */
import { createHmac } from 'node:crypto'
import { supabaseAnonKeyOpcional, supabaseUrlOpcional } from './supabase/env'

const TIEMPO_MAXIMO_MS = 1500

/** Un mismo error se escribe en los logs como mucho una vez cada 10 minutos (sin datos del visitante). */
const ultimoAviso = new Map<string, number>()
function avisar(funcion: string, detalle: string) {
  const ahora = Date.now()
  if (ahora - (ultimoAviso.get(funcion) ?? 0) < 600_000) return
  ultimoAviso.set(funcion, ahora)
  console.error(`[registro] ${funcion}: ${detalle}`)
}

function secreto(): string | null {
  const valor = process.env.LICENCIAS_API_SECRETO?.trim()
  return valor && valor.length >= 32 ? valor : null
}

/** Llama a una función de Supabase. Devuelve null si no está configurado o si falla. */
async function llamar<T>(funcion: string, parametros: Record<string, unknown>): Promise<T | null> {
  const url = supabaseUrlOpcional()
  const llave = supabaseAnonKeyOpcional()
  const s = secreto()
  if (!url || !llave || !s) return null
  try {
    const respuesta = await fetch(`${url}/rest/v1/rpc/${funcion}`, {
      method: 'POST',
      headers: { apikey: llave, Authorization: `Bearer ${llave}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_secreto: s, ...parametros }),
      signal: AbortSignal.timeout(TIEMPO_MAXIMO_MS),
      cache: 'no-store',
    })
    if (!respuesta.ok) {
      avisar(funcion, `HTTP ${respuesta.status}`)
      return null
    }
    const texto = await respuesta.text()
    return (texto ? JSON.parse(texto) : null) as T | null
  } catch (err) {
    avisar(funcion, err instanceof Error ? err.message : 'error')
    return null
  }
}

export type DatosVisita = {
  pais?: string
  region?: string
  ciudad?: string
  latitud?: string
  longitud?: string
  zonaHoraria?: string
  navegador?: string
  sistema?: string
  dispositivo?: string
  idioma?: string
  pantalla?: string
  referente?: string
}

export async function registrarVisita(
  id: string,
  tipo: 'inicio' | 'pagina' | 'ping',
  ip: string,
  ruta: string,
  datos: DatosVisita,
): Promise<void> {
  await llamar('api_visita', { p_id: id, p_tipo: tipo, p_ip: ip, p_ruta: ruta, p_datos: datos })
}

export async function listaIpsBloqueadas(): Promise<string[] | null> {
  return llamar<string[]>('api_ips_bloqueadas', {})
}

export async function registrarDescarga(
  producto: 'dalmata' | 'smartparking',
  version: string,
  ip: string,
  pais?: string,
  ciudad?: string,
): Promise<void> {
  const s = secreto()
  if (!s) return
  // HMAC de la IP: sirve para no contar dos veces el mismo clic, sin guardar la IP.
  const ipHash = createHmac('sha256', s).update(`descarga:${ip}`).digest('hex').slice(0, 32)
  await llamar('api_registrar_descarga', {
    p_producto: producto,
    p_version: version,
    p_pais: pais ?? null,
    p_ciudad: ciudad ?? null,
    p_ip_hash: ipHash,
  })
}
