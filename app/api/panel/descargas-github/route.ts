import { NextResponse } from 'next/server'
import { crearClienteServer } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

const REPO = '1233-ASMG/Instaladores'

type Release = {
  tag_name: string
  published_at: string | null
  assets: { name: string; download_count: number; created_at: string }[]
}

export type InstaladorGitHub = { version: string; archivo: string; descargas: number; publicado: string | null }

/**
 * Contador oficial de GitHub para cada instalador (.exe) del repo público Instaladores.
 * GitHub solo da el total por archivo (sin fechas); las fechas salen de la tabla descargas.
 * La respuesta de GitHub se guarda en caché 1 hora (sin token, GitHub permite 60 consultas/hora
 * por IP, y las de Vercel son compartidas: con GITHUB_TOKEN el límite sube a 5000).
 */
export async function GET() {
  const supabase = await crearClienteServer()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ ok: false, error: 'Debes iniciar sesión.' }, { status: 401 })
  const admin = await supabase.rpc('es_admin')
  if (admin.error || admin.data !== true) return NextResponse.json({ ok: false, error: 'No autorizado.' }, { status: 403 })

  try {
    const respuesta = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=100`, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'urvicod-web',
        // Opcional: token sin permisos (solo lectura de repos públicos) para subir el límite de 60 a 5000/hora.
        ...(process.env.GITHUB_TOKEN?.trim() ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN.trim()}` } : {}),
      },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    })
    if (!respuesta.ok) throw new Error(`GitHub HTTP ${respuesta.status}`)
    const releases = (await respuesta.json()) as Release[]

    const porProducto: Record<'dalmata' | 'smartparking', InstaladorGitHub[]> = { dalmata: [], smartparking: [] }
    for (const release of releases) {
      const producto = release.tag_name.startsWith('smartparking') ? 'smartparking'
        : release.tag_name.startsWith('dalmatiancount') ? 'dalmata' : null
      if (!producto) continue
      for (const asset of release.assets) {
        if (!asset.name.toLowerCase().endsWith('.exe')) continue
        porProducto[producto].push({
          version: release.tag_name.replace(/^.*-v/, ''),
          archivo: asset.name,
          descargas: asset.download_count,
          publicado: release.published_at ?? asset.created_at,
        })
      }
    }
    return NextResponse.json({ ok: true, ...porProducto }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (err) {
    console.error('[panel/descargas-github]', err)
    return NextResponse.json({ ok: false, error: 'No se pudo consultar GitHub.' }, { status: 502 })
  }
}
