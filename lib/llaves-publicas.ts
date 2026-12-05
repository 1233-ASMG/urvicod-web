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

/** MR SmartParking: LICENSE_PUBLIC_KEY de src/services/license.js de Software-SmartParking (RSA). */
export const LLAVE_PUBLICA_SMARTPARKING = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA3ACtZakO9r/InruVdwAb
Okxin8HKL+g6rU+YWgF9RgScstrG3mn9TkomfqDAnTyG3PtM1G8NLniVpJ2b3Mmk
sCxBH+xp1rHxwC5S7Uis6LBitx/CcKA2pP20WXoSfnmbp/l+JxGpZUHaDJtYgLwp
NM9K2zSoZiwcPSmWQd1vLDlrawe1pTsSM5fggXW/ZATGtxJMRpzLXv1t6xFjkVh6
I6IxhHwquD4Nt7V4rilD9gK3xfYRinY4Wd7eXtBAlYtqXrpRrnefjlG/Bic/gBiP
W3HUz815KG8QySL1xQmCKcaTl6VuOyQZc5nLv0DWQiAWZqsQ7KZPBj8tpuNkP5Qe
JwIDAQAB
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
