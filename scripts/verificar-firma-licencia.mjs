/**
 * Smoke test local: genera un par Ed25519, firma como el portal y verifica.
 * Uso: node scripts/verificar-firma-licencia.mjs
 */
import { createPrivateKey, createPublicKey, generateKeyPairSync, sign, verify } from 'node:crypto'

function canonico(datos) {
  return JSON.stringify({
    v: 1,
    equipo: datos.equipo.trim(),
    nit: datos.nit.replace(/\D/g, ''),
    razonSocial: datos.razonSocial.trim(),
    usuarios: datos.usuarios,
    actualizacionesHasta: datos.actualizacionesHasta,
  })
}

const { privateKey, publicKey } = generateKeyPairSync('ed25519')
const privada = privateKey.export({ type: 'pkcs8', format: 'pem' }).toString()
const publica = publicKey.export({ type: 'spki', format: 'pem' }).toString()

const datos = {
  equipo: 'abcdef0123456789abcdef0123456789',
  nit: '901.555.444-5',
  razonSocial: 'Comercial Los Pinos S.A.S.',
  usuarios: 3,
  actualizacionesHasta: '2027-12-31',
}

const texto = canonico(datos)
const firmaBuf = sign(null, Buffer.from(texto), createPrivateKey(privada))
const archivo = `${Buffer.from(texto).toString('base64url')}.${firmaBuf.toString('base64url')}`

const punto = archivo.lastIndexOf('.')
const cuerpo = archivo.slice(0, punto)
const firma = archivo.slice(punto + 1)
const mensaje = Buffer.from(cuerpo, 'base64url')
const ok = verify(null, mensaje, createPublicKey(publica), Buffer.from(firma, 'base64url'))

if (!ok) {
  console.error('Fallo: la firma no verifica')
  process.exit(1)
}
if (mensaje.toString('utf8') !== texto) {
  console.error('Fallo: el payload no coincide con el canónico')
  process.exit(1)
}
const parseado = JSON.parse(mensaje.toString('utf8'))
if (parseado.nit !== '9015554445' || parseado.v !== 1) {
  console.error('Fallo: NIT o versión incorrectos', parseado)
  process.exit(1)
}

console.log('OK: formato .lic compatible (payload.base64url + firma.base64url Ed25519)')
