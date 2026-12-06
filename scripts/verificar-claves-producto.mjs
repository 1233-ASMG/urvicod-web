// Claves de producto: formato, dígito de control y normalización.
import assert from 'node:assert/strict'
import { claveValida, generarClave, normalizarClave, productoDeClave } from '../lib/claves-producto.ts'

const vistas = new Set()
for (let i = 0; i < 2000; i++) {
  const d = generarClave('dalmata')
  const s = generarClave('smartparking')
  assert.ok(claveValida(d), d)
  assert.ok(claveValida(s), s)
  assert.equal(productoDeClave(d), 'dalmata')
  assert.equal(productoDeClave(s), 'smartparking')
  assert.doesNotMatch(d.slice(5) + s.slice(5), /[01OIL]/)
  vistas.add(d)
}
assert.equal(vistas.size, 2000, 'no se repiten')

const c = generarClave('dalmata')
// Un símbolo cambiado lo detecta el dígito de control (casi siempre: 1/31 de falso positivo).
let detectados = 0
for (let i = 5; i < c.length; i++) {
  if (c[i] === '-') continue
  const otro = c[i] === 'A' ? 'B' : 'A'
  if (!claveValida(c.slice(0, i) + otro + c.slice(i + 1))) detectados++
}
assert.ok(detectados >= 10, `detectó ${detectados} de 14 cambios`)

assert.equal(normalizarClave(` ${c.toLowerCase().replace(/-/g, ' ')} `), c)
assert.equal(normalizarClave(c.replace(/-/g, '')), c)
assert.ok(!claveValida('DALM-AAAA-AAAA'))
assert.ok(!claveValida(c.replace('DALM', 'SMPK')) || productoDeClave(c.replace('DALM', 'SMPK')) === 'smartparking')
console.log('✓ claves de producto: formato, control y normalización')
