/**
 * Firma de licencias SmartParking (software de parqueadero).
 *
 * Formato: JWT RS256 con issuer `mrsmartservice`, el mismo que emite
 * mrsmartservice-backend (`src/modules/licenses/licenses.service.ts`) y que
 * valida el escritorio en `software-smartparking/src/services/license.js`:
 *   - sid === 3 (SOFTWARE_ID del parqueadero)
 *   - major_max >= versión mayor instalada
 *   - machine_id obligatorio: debe coincidir con el "Machine ID" del PC. Una
 *     licencia sin equipo serviría en cualquier PC, así que el portal no la emite.
 *     En red (HOST/CLIENT) solo el PC servidor activa la licencia: se emite con
 *     el Machine ID de ese PC.
 *   - exp opcional: si viene, la licencia deja de valer en esa fecha
 *
 * La llave privada RSA solo se lee en el servidor (SMARTPARKING_LICENCIA_PRIVADA).
 * Debe ser la pareja de la llave pública embebida en SmartParking; es la misma
 * llave que usa el backend en LICENSE_PRIVATE_KEY.
 */
import { createPrivateKey, randomUUID, sign, type KeyObject } from 'node:crypto'
import { readFileSync } from 'node:fs'

export const SMARTPARKING_SOFTWARE_ID = 3
export const SMARTPARKING_ISSUER = 'mrsmartservice'

export type EntradaLicenciaSmartParking = {
  /** Machine ID del PC (16 caracteres hex). Obligatorio. En red, el del PC servidor. */
  machineId: string
  nit: string
  razonSocial: string
  email: string
  /** Versión mayor máxima que cubre la licencia (1 = v1.x). */
  versionMax: number
  /** Cantidad de puestos/equipos contratados (informativo para el cliente). */
  equipos: number
  /** AAAA-MM-DD. Vacío = licencia perpetua. */
  venceEl: string
}

export type PayloadSmartParking = {
  sid: number
  type: 'perpetual' | 'subscription'
  major_max: number
  max_sites: number
  max_devices: number
  machine_id: string
  email: string | null
  nit: string
  company: string
  lic: string
  iss: string
  iat: number
  exp?: number
}

const MACHINE_ID = /^[0-9A-F]{16}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function parsearEntradaSmartParking(cuerpo: unknown): EntradaLicenciaSmartParking {
  if (!cuerpo || typeof cuerpo !== 'object') throw new Error('Datos de licencia incompletos')
  const raw = cuerpo as Record<string, unknown>
  const machineId = String(raw.machineId ?? raw.equipo ?? '').trim().toUpperCase()
  const nit = String(raw.nit ?? '').trim()
  const razonSocial = String(raw.razonSocial ?? '').trim()
  const email = String(raw.email ?? '').trim().toLowerCase()
  const versionMax = Number(raw.versionMax ?? 1)
  const equipos = Number(raw.equipos ?? raw.usuarios ?? 1)
  const venceEl = String(raw.venceEl ?? '').trim()

  if (!machineId) {
    throw new Error('Pega el Machine ID que muestra SmartParking. En red, el del PC servidor.')
  }
  if (!MACHINE_ID.test(machineId)) {
    throw new Error('El Machine ID debe tener 16 caracteres (0-9 y A-F), tal como lo muestra SmartParking')
  }
  if (!nit.replace(/\D/g, '')) throw new Error('Escribe el NIT de la empresa')
  if (nit.length > 20) throw new Error('El NIT es demasiado largo')
  if (!razonSocial) throw new Error('Escribe la razón social')
  if (razonSocial.length > 200) throw new Error('La razón social es demasiado larga')
  if (email && (email.length > 200 || !EMAIL.test(email))) throw new Error('El correo no es válido')
  if (!Number.isInteger(versionMax) || versionMax < 1 || versionMax > 99) {
    throw new Error('La versión máxima debe ser un entero entre 1 y 99')
  }
  if (!Number.isInteger(equipos) || equipos < 1 || equipos > 1000) {
    throw new Error('La cantidad de equipos debe ser un entero entre 1 y 1000')
  }
  if (venceEl) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(venceEl) || Number.isNaN(Date.parse(`${venceEl}T23:59:59-05:00`))) {
      throw new Error('La fecha de vencimiento debe ser AAAA-MM-DD')
    }
    if (Date.parse(`${venceEl}T23:59:59-05:00`) <= Date.now()) {
      throw new Error('La fecha de vencimiento ya pasó')
    }
  }
  return { machineId, nit, razonSocial, email, versionMax, equipos, venceEl }
}

/** Lee el PEM privado RSA desde env (contenido PEM con \n o ruta a un .pem). */
export function leerPemPrivadoSmartParking(): string {
  const valor = process.env.SMARTPARKING_LICENCIA_PRIVADA?.trim()
  if (!valor) throw new Error('Falta SMARTPARKING_LICENCIA_PRIVADA en las variables de entorno del servidor')
  if (valor.includes('BEGIN') && valor.includes('PRIVATE KEY')) {
    return valor.includes('\\n') ? valor.replace(/\\n/g, '\n') : valor
  }
  return readFileSync(valor, 'utf8')
}

function b64url(datos: string | Buffer): string {
  return Buffer.from(datos).toString('base64url')
}

export function construirPayloadSmartParking(
  datos: EntradaLicenciaSmartParking,
  id: string = randomUUID(),
  ahora: number = Date.now(),
): PayloadSmartParking {
  if (!MACHINE_ID.test(datos.machineId)) {
    throw new Error('La licencia de SmartParking necesita un Machine ID válido')
  }
  const payload: PayloadSmartParking = {
    sid: SMARTPARKING_SOFTWARE_ID,
    type: datos.venceEl ? 'subscription' : 'perpetual',
    major_max: datos.versionMax,
    max_sites: 1,
    max_devices: datos.equipos,
    machine_id: datos.machineId,
    email: datos.email || null,
    nit: datos.nit.replace(/\D/g, ''),
    company: datos.razonSocial,
    lic: id,
    iss: SMARTPARKING_ISSUER,
    iat: Math.floor(ahora / 1000),
  }
  // Fin del día en hora de Colombia.
  if (datos.venceEl) payload.exp = Math.floor(Date.parse(`${datos.venceEl}T23:59:59-05:00`) / 1000)
  return payload
}

/** Firma el payload como JWT RS256 (compatible con jsonwebtoken.verify). */
export function firmarJwtRs256(payload: object, privadaPem: string): string {
  let llave: KeyObject
  try {
    llave = createPrivateKey(privadaPem)
  } catch {
    throw new Error('SMARTPARKING_LICENCIA_PRIVADA no es un PEM válido')
  }
  if (llave.asymmetricKeyType !== 'rsa') {
    throw new Error('SMARTPARKING_LICENCIA_PRIVADA debe ser una llave RSA (RS256)')
  }
  const cabecera = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const cuerpo = b64url(JSON.stringify(payload))
  const firma = sign('RSA-SHA256', Buffer.from(`${cabecera}.${cuerpo}`), llave)
  return `${cabecera}.${cuerpo}.${b64url(firma)}`
}

export function firmarLicenciaSmartParking(
  datos: EntradaLicenciaSmartParking,
  opciones: { privadaPem?: string; id?: string; ahora?: number } = {},
): { token: string; payload: PayloadSmartParking } {
  const payload = construirPayloadSmartParking(datos, opciones.id, opciones.ahora)
  const token = firmarJwtRs256(payload, opciones.privadaPem ?? leerPemPrivadoSmartParking())
  return { token, payload }
}
