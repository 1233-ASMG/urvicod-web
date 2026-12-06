/**
 * Claves de producto (plan B): PREFIJO-XXXX-XXXX-XXXX.
 * - Alfabeto de 31 símbolos sin 0/O ni 1/I/L para que se puedan dictar por teléfono.
 * - El último símbolo es un dígito de control: detecta un error de escritura antes de
 *   gastar un intento contra el servidor (el límite de intentos es por IP).
 * - 11 símbolos aleatorios ≈ 54 bits: con el límite de intentos no se pueden adivinar.
 */
import { randomInt } from 'node:crypto'
import type { ProductoLicencia } from './licencias-tipos'

export const PREFIJO_CLAVE: Record<ProductoLicencia, string> = {
  dalmata: 'DALM',
  smartparking: 'SMPK',
}

const FORMATO = /^(DALM|SMPK)-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}$/
/** Sin 0, O, 1, I ni L. */
export const VALIDOS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'

function control(prefijo: string, cuerpo: string): string {
  let suma = 0
  const texto = `${prefijo}${cuerpo}`
  for (let i = 0; i < texto.length; i++) suma = (suma * 33 + texto.charCodeAt(i) * (i + 7)) % 1_000_003
  return VALIDOS[suma % VALIDOS.length]
}

/** Quita espacios y guiones de más y pasa a mayúsculas. */
export function normalizarClave(texto: string): string {
  const limpio = String(texto ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '')
  if (limpio.length !== 16) return String(texto ?? '').trim().toUpperCase()
  return `${limpio.slice(0, 4)}-${limpio.slice(4, 8)}-${limpio.slice(8, 12)}-${limpio.slice(12, 16)}`
}

export function productoDeClave(clave: string): ProductoLicencia | null {
  const prefijo = clave.slice(0, 4)
  if (prefijo === 'DALM') return 'dalmata'
  if (prefijo === 'SMPK') return 'smartparking'
  return null
}

export function claveValida(clave: string): boolean {
  if (!FORMATO.test(clave)) return false
  const prefijo = clave.slice(0, 4)
  const cuerpo = clave.slice(5).replace(/-/g, '')
  return control(prefijo, cuerpo.slice(0, 11)) === cuerpo[11]
}

export function generarClave(producto: ProductoLicencia): string {
  const prefijo = PREFIJO_CLAVE[producto]
  let cuerpo = ''
  for (let i = 0; i < 11; i++) cuerpo += VALIDOS[randomInt(VALIDOS.length)]
  cuerpo += control(prefijo, cuerpo)
  return `${prefijo}-${cuerpo.slice(0, 4)}-${cuerpo.slice(4, 8)}-${cuerpo.slice(8, 12)}`
}
