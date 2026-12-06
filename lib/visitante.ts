/**
 * Datos del visitante que se pueden saber desde el servidor, sin pedirle permisos:
 * IP pública, ubicación aproximada (la calcula Vercel a partir de la IP) y navegador.
 *
 * Lo que NO se puede saber, y por qué:
 * - IP local del dispositivo (192.168.x.x): los navegadores la ocultan desde 2019 por privacidad.
 * - Ubicación exacta (GPS): exige que el visitante acepte un permiso; aquí solo es la ciudad aproximada.
 */

type Encabezados = { get(nombre: string): string | null }

/**
 * IP pública del visitante. En Vercel, x-real-ip y x-forwarded-for los pone el propio Vercel
 * (sobrescribe lo que mande el cliente), así que no se pueden falsificar.
 */
export function ipDelVisitante(h: Encabezados): string | null {
  const ip = (h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0] || '').trim().toLowerCase()
  return ip || null
}

function decodificar(valor: string | null): string | undefined {
  if (!valor) return undefined
  try {
    return decodeURIComponent(valor)
  } catch {
    return valor
  }
}

/** Ubicación aproximada según la IP (solo existe en Vercel; en local viene vacía). */
export function ubicacionDelVisitante(h: Encabezados) {
  return {
    pais: h.get('x-vercel-ip-country') ?? undefined,
    region: h.get('x-vercel-ip-country-region') ?? undefined,
    ciudad: decodificar(h.get('x-vercel-ip-city')),
    latitud: h.get('x-vercel-ip-latitude') ?? undefined,
    longitud: h.get('x-vercel-ip-longitude') ?? undefined,
    zonaHoraria: h.get('x-vercel-ip-timezone') ?? undefined,
  }
}

const BOT =
  /bot|crawl|spider|slurp|scrap|facebookexternalhit|whatsapp|telegram|preview|lighthouse|pagespeed|headless|phantom|puppeteer|playwright|selenium|curl|wget|python|java\/|go-http|axios|node-fetch|httpclient|monitor|uptime|vercel/i

/** true si el user-agent es de un robot, un rastreador o un script (o si no trae ninguno). */
export function esBot(userAgent: string | null): boolean {
  return !userAgent || BOT.test(userAgent)
}

/** Navegador, sistema y tipo de dispositivo a partir del user-agent (sin librerías externas). */
export function describirNavegador(userAgent: string) {
  const ua = userAgent
  const navegador =
    /Edg\//.test(ua) ? 'Edge'
    : /OPR\/|Opera/.test(ua) ? 'Opera'
    : /SamsungBrowser/.test(ua) ? 'Samsung Internet'
    : /Firefox\/|FxiOS/.test(ua) ? 'Firefox'
    : /Chrome\/|CriOS/.test(ua) ? 'Chrome'
    : /Safari\//.test(ua) ? 'Safari'
    : 'Otro'

  const sistema =
    /Windows NT/.test(ua) ? 'Windows'
    : /Android/.test(ua) ? 'Android'
    : /iPhone|iPad|iPod/.test(ua) ? 'iOS'
    : /Mac OS X/.test(ua) ? 'macOS'
    : /CrOS/.test(ua) ? 'ChromeOS'
    : /Linux/.test(ua) ? 'Linux'
    : 'Otro'

  const dispositivo = /iPad|Tablet/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua))
    ? 'tableta'
    : /Mobi|iPhone|Android/.test(ua) ? 'movil' : 'computador'

  return { navegador, sistema, dispositivo }
}
