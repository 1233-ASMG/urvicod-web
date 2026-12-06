import { NextResponse } from 'next/server'
import { generarClave } from '@/lib/claves-producto'
import { esProductoLicencia } from '@/lib/licencias-tipos'
import { crearClienteServer } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

/** Solo peticiones desde el propio sitio (defensa extra contra CSRF). */
function origenValido(request: Request): boolean {
  const origen = request.headers.get('origin')
  if (!origen) return false
  try {
    return new URL(origen).host === new URL(request.url).host
  } catch {
    return false
  }
}

const FECHA = /^\d{4}-\d{2}-\d{2}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * El vendedor genera claves de producto. Se guardan con su sesión: la RLS exige que esté en
 * public.vendedores, que la fila salga "disponible" y a su nombre.
 */
export async function POST(request: Request) {
  try {
    if (!origenValido(request)) return NextResponse.json({ ok: false, error: 'Origen no permitido.' }, { status: 403 })
    const supabase = await crearClienteServer()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ ok: false, error: 'Debes iniciar sesión.' }, { status: 401 })
    const vendedor = await supabase.rpc('es_vendedor')
    if (vendedor.error || vendedor.data !== true) {
      return NextResponse.json({ ok: false, error: 'Tu cuenta no está autorizada para emitir licencias.' }, { status: 403 })
    }

    const raw = ((await request.json().catch(() => null)) ?? {}) as Record<string, unknown>
    const producto = raw.producto
    if (!esProductoLicencia(producto)) return NextResponse.json({ ok: false, error: 'Elige el software.' }, { status: 400 })
    const nit = String(raw.nit ?? '').replace(/\D/g, '')
    const razonSocial = String(raw.razonSocial ?? '').trim()
    const email = String(raw.email ?? '').trim().toLowerCase()
    const usuarios = Number(raw.usuarios ?? 1)
    const cantidad = Number(raw.cantidad ?? 1)
    const actualizacionesHasta = String(raw.actualizacionesHasta ?? '').trim()
    const versionMax = Number(raw.versionMax ?? 1)

    const error = (mensaje: string) => NextResponse.json({ ok: false, error: mensaje }, { status: 400 })
    if (!nit || nit.length > 20) return error('Escribe el NIT de la empresa.')
    if (!razonSocial || razonSocial.length > 200) return error('Escribe la razón social.')
    if (email && (email.length > 200 || !EMAIL.test(email))) return error('El correo no es válido.')
    if (!Number.isInteger(usuarios) || usuarios < 1 || usuarios > 500) return error('El cupo de usuarios debe estar entre 1 y 500.')
    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 20) return error('Puedes generar de 1 a 20 claves a la vez.')
    if (producto === 'dalmata' && !FECHA.test(actualizacionesHasta)) return error('Elige hasta cuándo tiene actualizaciones.')
    if (producto === 'smartparking' && (!Number.isInteger(versionMax) || versionMax < 1 || versionMax > 99)) {
      return error('La versión máxima debe estar entre 1 y 99.')
    }

    const filas = Array.from({ length: cantidad }, () => ({
      clave: generarClave(producto),
      producto,
      nit,
      razon_social: razonSocial,
      email_cliente: email || null,
      cupo_usuarios: usuarios,
      actualizaciones_hasta: producto === 'dalmata' ? actualizacionesHasta : null,
      version_max: producto === 'smartparking' ? versionMax : null,
      creado_por: user.id,
    }))
    const { data, error: errorInsert } = await supabase.from('claves_producto').insert(filas).select('id, clave')
    if (errorInsert || !data) {
      console.error('[licencias/claves] insert', errorInsert)
      return NextResponse.json({ ok: false, error: 'No se pudieron guardar las claves. Intenta de nuevo.' }, { status: 500 })
    }
    return NextResponse.json({ ok: true, claves: data })
  } catch (err) {
    console.error('[licencias/claves]', err)
    return NextResponse.json({ ok: false, error: 'Error inesperado. Intenta de nuevo.' }, { status: 500 })
  }
}
