/**
 * Prueba local de licencias SmartParking emitidas por el portal.
 * Uso: npm run test:licencia-smartparking
 *
 * 1. Genera un par RSA de prueba y firma con lib/licencia-smartparking.ts.
 * 2. Verifica firma y claims con node:crypto (lo mismo que exige SmartParking).
 * 3. Si encuentra el repo software-smartparking al lado (o en SMARTPARKING_DIR),
 *    carga SU license.js real con la llave pública de prueba y activa la licencia.
 */
import assert from 'node:assert/strict'
import { createPublicKey, generateKeyPairSync, verify } from 'node:crypto'
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  construirPayloadSmartParking,
  firmarLicenciaSmartParking,
  parsearEntradaSmartParking,
} from '../lib/licencia-smartparking.ts'

const aqui = dirname(fileURLToPath(import.meta.url))
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
const privada = privateKey.export({ type: 'pkcs8', format: 'pem' }).toString()
const publica = publicKey.export({ type: 'spki', format: 'pem' }).toString()

function decodificar(token) {
  const [h, p, f] = token.split('.')
  const ok = verify('RSA-SHA256', Buffer.from(`${h}.${p}`), createPublicKey(publica), Buffer.from(f, 'base64url'))
  return { ok, cabecera: JSON.parse(Buffer.from(h, 'base64url')), payload: JSON.parse(Buffer.from(p, 'base64url')) }
}

// --- Validación de entrada ---
assert.throws(() => parsearEntradaSmartParking({ machineId: 'xyz', nit: '9001', razonSocial: 'A' }), /Machine ID/)
assert.throws(() => parsearEntradaSmartParking({ machineId: '', nit: '9001', razonSocial: 'A' }), /Machine ID/)
assert.throws(() => parsearEntradaSmartParking({ machineId: '3FA2C19B07D4E8A1', nit: '', razonSocial: 'A' }), /NIT/)
assert.throws(() => parsearEntradaSmartParking({ machineId: '3FA2C19B07D4E8A1', nit: '9001', razonSocial: 'A', venceEl: '2001-01-01' }), /ya pasó/)
assert.throws(() => parsearEntradaSmartParking({ machineId: '3FA2C19B07D4E8A1', nit: '9001', razonSocial: 'A', versionMax: 0 }), /versión/)
const entrada = parsearEntradaSmartParking({
  machineId: '3fa2c19b07d4e8a1',
  nit: '901.555.444-5',
  razonSocial: 'Parqueadero Central S.A.S.',
  email: 'Admin@Parqueadero.co',
  versionMax: 1,
  equipos: 2,
  venceEl: '',
})
assert.equal(entrada.machineId, '3FA2C19B07D4E8A1')
assert.equal(entrada.email, 'admin@parqueadero.co')

// --- Firma y claims ---
const { token } = firmarLicenciaSmartParking(entrada, { privadaPem: privada, id: 'prueba-1' })
const { ok, cabecera, payload } = decodificar(token)
assert.ok(ok, 'la firma RS256 debe verificar con la llave pública')
assert.deepEqual(cabecera, { alg: 'RS256', typ: 'JWT', kid: 'sp-2026-12-05' })
assert.equal(payload.iss, 'mrsmartservice')
assert.equal(payload.sid, 3)
assert.equal(payload.major_max, 1)
assert.equal(payload.machine_id, '3FA2C19B07D4E8A1')
assert.equal(payload.nit, '9015554445')
assert.equal(payload.lic, 'prueba-1')
assert.equal(payload.type, 'perpetual')
assert.equal(payload.exp, undefined)

const conVence = construirPayloadSmartParking(
  { ...entrada, machineId: '', venceEl: '2030-06-30' },
  'x',
  Date.parse('2026-12-05T12:00:00Z'),
)
assert.equal(conVence.type, 'subscription')
assert.equal(conVence.machine_id, undefined)
assert.equal(new Date(conVence.exp * 1000).toISOString(), '2030-07-01T04:59:59.000Z') // 23:59:59 hora Colombia

assert.throws(
  () => firmarLicenciaSmartParking(entrada, { privadaPem: generateKeyPairSync('ed25519').privateKey.export({ type: 'pkcs8', format: 'pem' }).toString() }),
  /RSA/,
)
console.log('✓ firma y claims SmartParking correctos')

// --- Compatibilidad con el license.js real de SmartParking ---
const dirSp = resolve(process.env.SMARTPARKING_DIR ?? join(aqui, '..', '..', 'software-smartparking'))
const licenseJs = join(dirSp, 'src', 'services', 'license.js')
if (!existsSync(licenseJs) || !existsSync(join(dirSp, 'node_modules', 'jsonwebtoken'))) {
  console.log(`(se omite la prueba cruzada: no encontré ${licenseJs} con node_modules instalados)`)
  process.exit(0)
}

const temp = mkdtempSync(join(tmpdir(), 'sp-lic-'))
try {
  const requireSp = createRequire(join(dirSp, 'package.json'))
  const rutaJwt = requireSp.resolve('jsonwebtoken')
  let fuente = readFileSync(licenseJs, 'utf8')
  // Se verifica solo con la llave de prueba (en el programa: la nueva y la original).
  const conLlave = fuente.replace(/let publicKeysInUse = \[[^\]]+\];/, `let publicKeysInUse = [${JSON.stringify(publica)}];`)
  assert.notEqual(conLlave, fuente, 'no encontré publicKeysInUse en license.js de SmartParking')
  fuente = conLlave
  fuente = fuente.replace("require('jsonwebtoken')", `require(${JSON.stringify(rutaJwt)})`)
  writeFileSync(join(temp, 'license.js'), fuente)
  copyFileSync(join(dirSp, 'src', 'services', 'messages.js'), join(temp, 'messages.js'))
  const lic = createRequire(join(temp, 'x.js'))('./license.js')

  const mid = lic.getMachineId()
  // El Machine ID tiene que seguir igual cuando el programa se vuelve a abrir. Antes se calculaba
  // con contadores de CPU que cambian cada instante: la licencia activaba y al reabrir ya no valía.
  const fin = Date.now() + 1500
  while (Date.now() < fin) Math.sqrt(Math.random())
  await new Promise((r) => setTimeout(r, 300))
  assert.equal(lic.getMachineId(), mid, 'el Machine ID de SmartParking debe ser estable en el tiempo')
  const datos = { ...entrada, machineId: mid }
  const tokenPc = firmarLicenciaSmartParking(datos, { privadaPem: privada }).token
  const activa = lic.activate(temp, tokenPc)
  assert.equal(activa.ok, true, `SmartParking debe aceptar la licencia: ${activa.message ?? ''}`)
  assert.equal(lic.getStatus(temp).active, true)

  const otroPc = firmarLicenciaSmartParking({ ...datos, machineId: 'AAAAAAAAAAAAAAAA' }, { privadaPem: privada }).token
  assert.equal(lic.activate(temp, otroPc).ok, false, 'una licencia de otro PC debe rechazarse')

  const libre = firmarLicenciaSmartParking({ ...datos, machineId: '' }, { privadaPem: privada }).token
  assert.equal(lic.activate(temp, libre).ok, false, 'una licencia sin Machine ID se rechaza (serviría en cualquier PC)')

  const otraLlave = generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey.export({ type: 'pkcs8', format: 'pem' }).toString()
  assert.equal(lic.activate(temp, firmarLicenciaSmartParking(datos, { privadaPem: otraLlave }).token).ok, false)

  // Licencia vencida: se firma con fecha de emisión pasada y exp en el pasado.
  const vencida = { ...construirPayloadSmartParking(datos, 'v', Date.parse('2020-01-01')), exp: Math.floor(Date.parse('2020-02-01') / 1000) }
  const { firmarJwtRs256 } = await import('../lib/licencia-smartparking.ts')
  assert.equal(lic.activate(temp, firmarJwtRs256(vencida, privada)).ok, false, 'una licencia vencida debe rechazarse')

  console.log('✓ el license.js real de SmartParking acepta las licencias del portal (y rechaza otro PC, sin PC, otra llave y vencidas)')
} finally {
  rmSync(temp, { recursive: true, force: true })
}
