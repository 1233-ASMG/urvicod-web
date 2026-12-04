/**
 * Firma de licencias DalmatianCount MYR (mismo formato offline que
 * Dalmata-ERP `tools/emitir-licencia.mjs` y `src/core/licencia.ts`).
 * La llave privada solo se lee en el servidor vía DALMATA_LICENCIA_PRIVADA.
 */
import { createPrivateKey, sign } from 'node:crypto'
import { readFileSync } from 'node:fs'

export type DatosLicencia = {
  v: 1
  equipo: string
  nit: string
  razonSocial: string
  usuarios: number
  actualizacionesHasta: string
}

export type EntradaLicencia = {
  equipo: string
  nit: string
  razonSocial: string
  usuarios: number
  actualizacionesHasta: string
}

/** Canonicaliza los datos exactamente como el verificador del escritorio. */
export function canonicoLicencia(datos: EntradaLicencia): string {
  const nit = datos.nit.replace(/\D/g, '')
  if (!nit) throw new Error('La licencia necesita el NIT')
  if (!datos.equipo.trim()) throw new Error('La licencia necesita el equipo')
  if (!datos.razonSocial.trim()) throw new Error('La licencia necesita la razón social')
  if (!Number.isInteger(datos.usuarios) || datos.usuarios < 1) {
    throw new Error('El cupo de usuarios de la licencia no es válido')
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datos.actualizacionesHasta)) {
    throw new Error('La fecha de actualizaciones no es válida')
  }
  const cuerpo: DatosLicencia = {
    v: 1,
    equipo: datos.equipo.trim(),
    nit,
    razonSocial: datos.razonSocial.trim(),
    usuarios: datos.usuarios,
    actualizacionesHasta: datos.actualizacionesHasta,
  }
  return JSON.stringify(cuerpo)
}

/**
 * Lee el PEM privado desde env.
 * Acepta el contenido PEM completo (recomendado en Vercel) o una ruta local a un .pem.
 */
export function leerPemPrivado(): string {
  const valor = process.env.DALMATA_LICENCIA_PRIVADA?.trim()
  if (!valor) {
    throw new Error('Falta DALMATA_LICENCIA_PRIVADA en las variables de entorno del servidor')
  }
  if (valor.includes('BEGIN') && valor.includes('PRIVATE KEY')) {
    return valor.includes('\\n') ? valor.replace(/\\n/g, '\n') : valor
  }
  return readFileSync(valor, 'utf8')
}

/** Firma Ed25519 → texto `.lic` (payload.base64url + firma.base64url). */
export function firmarLicencia(datos: EntradaLicencia, privadaPem?: string): string {
  const texto = canonicoLicencia(datos)
  const pem = privadaPem ?? leerPemPrivado()
  const firma = sign(null, Buffer.from(texto), createPrivateKey(pem))
  return `${Buffer.from(texto).toString('base64url')}.${firma.toString('base64url')}`
}

export function parsearEntradaLicencia(cuerpo: unknown): EntradaLicencia {
  if (!cuerpo || typeof cuerpo !== 'object') {
    throw new Error('Datos de licencia incompletos')
  }
  const raw = cuerpo as Record<string, unknown>
  const equipo = String(raw.equipo ?? '').trim()
  const nit = String(raw.nit ?? '').trim()
  const razonSocial = String(raw.razonSocial ?? raw.razon_social ?? '').trim()
  const usuarios = Number(raw.usuarios ?? raw.cupo_usuarios)
  const actualizacionesHasta = String(raw.actualizacionesHasta ?? raw.actualizaciones_hasta ?? '').trim()

  if (!equipo) throw new Error('Pega el ID del equipo que te envía el cliente')
  // Límites de longitud: evitan licencias o filas gigantes.
  if (equipo.length > 128) throw new Error('El ID del equipo es demasiado largo')
  if (nit.length > 20) throw new Error('El NIT es demasiado largo')
  if (razonSocial.length > 200) throw new Error('La razón social es demasiado larga')
  if (usuarios > 1000) throw new Error('El cupo de usuarios no puede pasar de 1000')
  if (!nit.replace(/\D/g, '')) throw new Error('Escribe el NIT de la empresa')
  if (!razonSocial) throw new Error('Escribe la razón social')
  if (!Number.isInteger(usuarios) || usuarios < 1) {
    throw new Error('El cupo de usuarios debe ser un número entero mayor o igual a 1')
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(actualizacionesHasta)) {
    throw new Error('La fecha “actualizaciones hasta” debe ser AAAA-MM-DD')
  }

  return { equipo, nit, razonSocial, usuarios, actualizacionesHasta }
}
