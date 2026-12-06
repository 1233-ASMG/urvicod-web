import { NextResponse, type NextRequest } from 'next/server'
import { ipEstaBloqueada } from '@/lib/bloqueo-ip'
import { siteConfig } from '@/lib/site-config'
import { actualizarSesion } from '@/lib/supabase/middleware'
import { ipDelVisitante } from '@/lib/visitante'

/** Rutas que nunca se bloquean: los programas de los clientes activan su licencia por aquí. */
const NUNCA_BLOQUEAR = ['/api/activacion/']

function escaparHtml(texto: string): string {
  return texto.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
}

/** Página sencilla para una IP bloqueada (HTTP 403). Le dice cómo pedir que la desbloqueen. */
function respuestaBloqueada(ip: string): NextResponse {
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Acceso restringido</title></head>
<body style="font-family:system-ui,sans-serif;background:#0b1120;color:#e2e8f0;display:grid;place-items:center;min-height:100vh;margin:0;padding:1rem">
<main style="max-width:28rem;text-align:center">
<h1 style="font-size:1.5rem">Acceso restringido</h1>
<p>El acceso a este sitio no está disponible desde tu conexión.</p>
<p>Si crees que es un error, escríbenos a ${escaparHtml(siteConfig.correo)} o al WhatsApp ${escaparHtml(siteConfig.telefonoVisible)} y menciona este código: <code>${escaparHtml(ip)}</code></p>
</main></body></html>`
  return new NextResponse(html, {
    status: 403,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  })
}

/**
 * Se ejecuta antes de cada petición:
 * 1. Si la IP está bloqueada, responde 403 y no deja pasar.
 * 2. En el portal (/licencias), refresca la sesión de Supabase.
 * Las visitas NO se registran aquí sino desde el navegador (/api/actividad): así los robots,
 * que casi nunca ejecutan JavaScript, quedan fuera solos, y se puede medir cuánto dura la visita.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const ip = ipDelVisitante(request.headers)

  if (ip && !NUNCA_BLOQUEAR.some((ruta) => pathname.startsWith(ruta)) && (await ipEstaBloqueada(ip))) {
    return respuestaBloqueada(ip)
  }

  if (pathname.startsWith('/licencias') || pathname.startsWith('/api/licencias') || pathname.startsWith('/api/panel')) {
    return actualizarSesion(request)
  }
  return NextResponse.next()
}

export const config = {
  matcher: [
    // Todo menos archivos estáticos de Next, imágenes y archivos públicos con extensión.
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|txt|xml)$).*)',
  ],
}
