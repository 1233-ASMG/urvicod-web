// Registro de visitas: detección de robots, lectura del navegador, IP y ubicación.
import assert from 'node:assert/strict'
import { describirNavegador, esBot, ipDelVisitante, ubicacionDelVisitante } from '../lib/visitante.ts'

const h = (o) => ({ get: (k) => o[k] ?? null })

// Robots y scripts: no se cuentan.
for (const ua of [
  null,
  '',
  'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
  'Mozilla/5.0 (compatible; bingbot/2.0)',
  'facebookexternalhit/1.1',
  'WhatsApp/2.23.20.0',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0 Safari/537.36',
  'curl/8.5.0',
  'python-requests/2.31',
  'Chrome-Lighthouse',
]) {
  assert.equal(esBot(ua), true, `robot: ${ua}`)
}

// Personas: sí se cuentan, con navegador, sistema y dispositivo correctos.
const casos = [
  ['Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36', 'Chrome', 'Android', 'movil'],
  ['Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1', 'Safari', 'iOS', 'movil'],
  ['Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1', 'Safari', 'iOS', 'tableta'],
  ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 Edg/131.0', 'Edge', 'Windows', 'computador'],
  ['Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0', 'Firefox', 'Windows', 'computador'],
  ['Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15', 'Safari', 'macOS', 'computador'],
  ['Mozilla/5.0 (Linux; Android 13; SM-X200) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36', 'Chrome', 'Android', 'tableta'],
  ['Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/25.0 Chrome/121.0 Mobile Safari/537.36', 'Samsung Internet', 'Android', 'movil'],
]
for (const [ua, navegador, sistema, dispositivo] of casos) {
  assert.equal(esBot(ua), false, `persona: ${ua}`)
  assert.deepEqual(describirNavegador(ua), { navegador, sistema, dispositivo }, ua)
}

// IP: x-real-ip primero; si no, el primer valor de x-forwarded-for; IPv6 en minúsculas.
assert.equal(ipDelVisitante(h({ 'x-real-ip': '181.50.1.2', 'x-forwarded-for': '9.9.9.9' })), '181.50.1.2')
assert.equal(ipDelVisitante(h({ 'x-forwarded-for': '181.50.1.2, 10.0.0.1' })), '181.50.1.2')
assert.equal(ipDelVisitante(h({ 'x-real-ip': '2800:E2:1A80::1' })), '2800:e2:1a80::1')
assert.equal(ipDelVisitante(h({})), null)

// Ubicación: la ciudad llega codificada desde Vercel.
const u = ubicacionDelVisitante(h({ 'x-vercel-ip-city': 'Bogot%C3%A1', 'x-vercel-ip-country': 'CO', 'x-vercel-ip-latitude': '4.6' }))
assert.equal(u.ciudad, 'Bogotá')
assert.equal(u.pais, 'CO')
assert.equal(u.latitud, '4.6')
assert.equal(ubicacionDelVisitante(h({ 'x-vercel-ip-city': '%E0%A4%A' })).ciudad, '%E0%A4%A', 'mal codificada no rompe')

console.log('OK: registro de visitas (robots, navegador, IP y ubicación)')
