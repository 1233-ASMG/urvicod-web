import type { NextConfig } from 'next'

/**
 * Configuración de Next.js.
 * Seguridad: cabeceras HTTP siguiendo recomendaciones OWASP.
 * Nota: NO se usa `ignoreBuildErrors` (ocultaría errores reales, mala práctica).
 */
const cabecerasSeguridad = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      // Auth + REST de Supabase (portal /licencias). El sitio marketing no los usa.
      "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; '),
  },
]

const nextConfig: NextConfig = {
  // Raíz explícita del proyecto (evita que Next tome carpetas padre del disco)
  turbopack: { root: process.cwd() },
  outputFileTracingRoot: process.cwd(),
  // Imágenes optimizadas por Next (no se desactiva: mejora rendimiento y SEO)
  images: { formats: ['image/avif', 'image/webp'] },
  async headers() {
    return [{ source: '/(.*)', headers: cabecerasSeguridad }]
  },
}

export default nextConfig
