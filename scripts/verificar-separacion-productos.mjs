/**
 * El portal no debe mezclar licencias de DalmatianCount MYR y SmartParking.
 * Uso: npm run test:productos
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { generateKeyPairSync } from 'node:crypto'
import { errorIdDeOtroProducto, esProductoLicencia, productoDelIdEquipo } from '../lib/licencias-tipos.ts'
import { firmarLicencia, parsearEntradaLicencia } from '../lib/licencia-firma.ts'
import { parsearEntradaSmartParking } from '../lib/licencia-smartparking.ts'

const idDalmata = 'a3f09c1d2b4e5f60718293a4b5c6d7e8' // 32 hex, como idEquipo de Dalmata-ERP
const idSmart = '3FA2C19B07D4E8A1' // 16 hex, como getMachineId de SmartParking

// El producto es obligatorio y solo acepta los dos conocidos.
assert.equal(esProductoLicencia('dalmata'), true)
assert.equal(esProductoLicencia('smartparking'), true)
for (const malo of [undefined, null, '', 'Dalmata', 'smart', 'parking', 1]) assert.equal(esProductoLicencia(malo), false)

// Cada ID se reconoce por su formato.
assert.equal(productoDelIdEquipo(idDalmata), 'dalmata')
assert.equal(productoDelIdEquipo(idDalmata.toUpperCase()), 'dalmata')
assert.equal(productoDelIdEquipo(idSmart), 'smartparking')
assert.equal(productoDelIdEquipo(` ${idSmart.toLowerCase()} `), 'smartparking')
assert.equal(productoDelIdEquipo('otro-formato'), null)

// Un ID del otro programa se rechaza con un mensaje que dice cuál es.
assert.equal(errorIdDeOtroProducto('dalmata', idDalmata), null)
assert.equal(errorIdDeOtroProducto('smartparking', idSmart), null)
assert.match(errorIdDeOtroProducto('dalmata', idSmart) ?? '', /SmartParking/)
assert.match(errorIdDeOtroProducto('smartparking', idDalmata) ?? '', /DalmatianCount/)
// Formato desconocido: lo decide el parser de cada producto.
assert.equal(errorIdDeOtroProducto('dalmata', 'equipo-de-pruebas'), null)

// El parser de SmartParking no acepta un ID de Dalmata.
assert.throws(() => parsearEntradaSmartParking({ machineId: idDalmata, nit: '9001', razonSocial: 'Parq' }), /Machine ID/)

// Una licencia Dalmata firmada no se parece a un JWT de SmartParking, y viceversa.
const { privateKey } = generateKeyPairSync('ed25519')
const pem = privateKey.export({ type: 'pkcs8', format: 'pem' }).toString()
const lic = firmarLicencia(
  parsearEntradaLicencia({ equipo: idDalmata, nit: '900123456', razonSocial: 'Ferretería', usuarios: 3, actualizacionesHasta: '2027-12-31' }),
  pem,
)
assert.equal(lic.split('.').length, 2, 'el .lic de Dalmata tiene dos partes')
assert.equal(JSON.parse(Buffer.from(lic.split('.')[0], 'base64url')).equipo, idDalmata)

// La API ya no tiene producto por defecto y valida el ID cruzado.
const ruta = readFileSync(new URL('../app/api/licencias/generar/route.ts', import.meta.url), 'utf8')
assert.ok(!/:\s*'dalmata'\s*$/m.test(ruta.split('esProductoLicencia(productoPedido)')[0]), 'no debe quedar un producto por defecto')
assert.ok(ruta.includes('esProductoLicencia(productoPedido)'), 'la API debe exigir el producto')
assert.ok(ruta.includes('errorIdDeOtroProducto(producto'), 'la API debe rechazar el ID del otro programa')

console.log('✓ el portal separa DalmatianCount MYR y SmartParking (producto obligatorio, IDs cruzados rechazados)')
