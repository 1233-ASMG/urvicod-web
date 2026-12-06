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
 * MR SmartParking: LICENSE_PUBLIC_KEY de src/services/license.js (RSA, kid sp-2026-12).
 * Reemplaza la llave anterior, cuya privada quedó expuesta en el historial de otro repo.
 */
export const LLAVE_PUBLICA_SMARTPARKING = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAiS9+wFb8APHx1VtnFCew
Nq+Z7a82OzN91oQtbwL2CG5W9k6dlVCuL6FpV3ZOYi1eGQ1hwfcSRUJxeQg+4tyN
UIN/q17p9gRsl/tuXj6fKPL1a7/TK8Rp7LRiVN7XUf9k1nvMw+wmqp5XwQzafKAT
VxxUEBgzQQOqXLGR3bs7y5KQnxBEaiZSesDuTvshZ8x56FnknA89AtrhI316tQDN
cnSM3x/fzp7B0+q8o7x8stBiIF/kHhNm4UxmERvmGiu2nXPdxoHXMCCzb1kqwKgN
7405oQPY6EkwQjfw0wtHRQbpBF1J37sW1E3JCgq82vksLAuEQGiUJg8yh7wlRY/6
dwIDAQAB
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
