import { after, NextResponse } from 'next/server'
import { registrarDescarga } from '@/lib/registro-servidor'
import { urlInstaladorDalmatianCount, urlInstaladorSmartParking } from '@/lib/site-config'
import { esBot, ipDelVisitante, ubicacionDelVisitante } from '@/lib/visitante'

export const dynamic = 'force-dynamic'

/** Enlace público → producto interno. */
const PRODUCTOS = {
  dalmatiancount: { producto: 'dalmata', url: urlInstaladorDalmatianCount },
  smartparking: { producto: 'smartparking', url: urlInstaladorSmartParking },
} as const

type Slug = keyof typeof PRODUCTOS

function destino(slug: string) {
  return slug in PRODUCTOS ? PRODUCTOS[slug as Slug] : null
}

/** Saca la versión del enlace de GitHub Releases (…/smartparking-v0.5.2/…) para el contador. */
function versionDe(url: string): string {
  return url.match(/v(\d+\.\d+\.\d+)/)?.[1] ?? ''
}

/**
 * /descargar/dalmatiancount y /descargar/smartparking: cuentan la descarga y redirigen al
 * instalador en GitHub Releases. Si el conteo falla, la descarga sigue igual.
 */
export async function GET(request: Request, { params }: { params: Promise<{ producto: string }> }) {
  const elegido = destino((await params).producto)
  const url = elegido?.url()
  if (!elegido || !url) return NextResponse.redirect(new URL('/proyectos', request.url))

  const ip = ipDelVisitante(request.headers)
  const prefetch = request.headers.get('purpose') === 'prefetch' || request.headers.get('sec-purpose')?.includes('prefetch')
  if (ip && !prefetch && !esBot(request.headers.get('user-agent'))) {
    const { pais, ciudad } = ubicacionDelVisitante(request.headers)
    after(() => registrarDescarga(elegido.producto, versionDe(url), ip, pais, ciudad))
  }
  return NextResponse.redirect(url, { status: 302, headers: { 'Cache-Control': 'no-store' } })
}

/** HEAD (lo usan algunos revisores de enlaces): redirige sin contar. */
export async function HEAD(request: Request, { params }: { params: Promise<{ producto: string }> }) {
  const url = destino((await params).producto)?.url()
  return NextResponse.redirect(url || new URL('/proyectos', request.url), 302)
}
