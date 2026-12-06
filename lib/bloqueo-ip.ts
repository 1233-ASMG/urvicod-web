/**
 * Lista de IPs bloqueadas, guardada en memoria 30 segundos para no consultar Supabase
 * en cada petición. Consecuencia: un bloqueo nuevo tarda hasta ~30 s en aplicarse.
 *
 * Si Supabase falla, se usa la última lista conocida (o ninguna): nunca se bloquea a todos
 * por un error, y la web sigue funcionando.
 */
import { listaIpsBloqueadas } from './registro-servidor'

const DURACION_MS = 30_000

let lista = new Set<string>()
let venceEn = 0
let cargando: Promise<void> | null = null

async function refrescar(): Promise<void> {
  const ips = await listaIpsBloqueadas()
  if (ips) lista = new Set(ips.map((ip) => ip.trim().toLowerCase()))
  venceEn = Date.now() + DURACION_MS
}

let cargadaAlgunaVez = false

export async function ipEstaBloqueada(ip: string): Promise<boolean> {
  if (Date.now() > venceEn) {
    // Si llegan muchas peticiones a la vez, solo una consulta a Supabase.
    cargando ??= refrescar().finally(() => {
      cargando = null
      cargadaAlgunaVez = true
    })
    // Solo la primera vez se espera la lista; después se usa la anterior mientras llega la nueva.
    if (!cargadaAlgunaVez) await cargando
  }
  return lista.has(ip)
}
