import { createPrivateKey, createPublicKey } from 'node:crypto'

/**
 * Llaves públicas que trae cada programa por dentro. Son públicas: sirven para comprobar
 * que la llave privada configurada en Vercel es la pareja correcta antes de firmar.
 * Si cambias la llave de un programa, actualízala aquí también.
 */

/** DalmatianCount MYR: src/shared/licencia-publica.ts de Dalmata-ERP (Ed25519). */
export const LLAVE_PUBLICA_DALMATA = `-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEA/GfJ3ryZ9ceccCgURqGBLNwMQRh0v59Op1nlfdr6I4E=
-----END PUBLIC KEY-----
`

/**
 * MR SmartParking: llave nueva (2026-12-05, huella f1fbf730facd7e35), pareja de
 * SMARTPARKING_LICENCIA_PRIVADA en Vercel. Está en el programa desde la 0.5.3. Reemplaza la
 * original, cuya privada quedó expuesta en el historial de otro repo (el programa la sigue
 * aceptando solo para las licencias ya entregadas).
 */
export const LLAVE_PUBLICA_SMARTPARKING = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAs4a/KtGJ3UnAH17xMH3z
CrI0n7jfMpNekFb/UpTCJuB6eDI5cmi8l/J+eCd2sCm6dKMGUG5KVBqMROHXah08
aHg4XWKBr3nMqT9KDkkitqRMreerE+1b8YiJHfDZffLBI56CRGJGUqNGorIa7gCw
K6WTWi3iFt+79MVAmgVdOQMaGkerQGWmn/WBlpbhE/OFWplte3rD8lrtwdzDTHbX
th/afbdLAKMBvbihJT/h8ldgo+YWbBihoRyzqNpWP2gxFCk0fQUbMHvZaYqADbZ1
+kfwltzK0P44DIuDiA3Sg6nT7gdGYEf23hgP24w/0LHHirn8U2bG3roX9KWj0hxt
qwIDAQAB
-----END PUBLIC KEY-----
`

function normalizada(pem: string): string {
  return createPublicKey(pem).export({ type: 'spki', format: 'der' }).toString('base64')
}

/** true si la llave privada es la pareja de la pública que trae el programa. */
export function esParejaDe(privadaPem: string, publicaPem: string): boolean {
  try {
    const derivada = createPublicKey(createPrivateKey(privadaPem)).export({ type: 'spki', format: 'der' }).toString('base64')
    return derivada === normalizada(publicaPem)
  } catch {
    return false
  }
}
