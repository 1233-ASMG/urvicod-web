import { randomUUID } from 'node:crypto'
import { NextResponse } from 'next/server'
import { firmarLicencia, leerPemPrivado, parsearEntradaLicencia } from '@/lib/licencia-firma'
import { firmarLicenciaSmartParking, leerPemPrivadoSmartParking, parsearEntradaSmartParking } from '@/lib/licencia-smartparking'
import { esParejaDe, LLAVE_PUBLICA_DALMATA, LLAVE_PUBLICA_SMARTPARKING } from '@/lib/llaves-publicas'
import { errorIdDeOtroProducto, esProductoLicencia, type ProductoLicencia } from '@/lib/licencias-tipos'
import { crearClienteServer } from '@/lib/supabase/server'

export const runtime = 'nodejs'

type Producto = ProductoLicencia

const COLUMNAS =
  'id, producto, nit, razon_social, equipo_id, cupo_usuarios, actualizaciones_hasta, version_max, vence_el, estado, creado_en'

type CuerpoOk = {
  ok: true
  producto: Producto
  contenido: string
  nombreArchivo: string
  licencia: {
    id: string
    producto: Producto
    nit: string
    razon_social: string
    equipo_id: string | null
    cupo_usuarios: number
    actualizaciones_hasta: string | null
    version_max: number | null
    vence_el: string | null
    estado: string
    creado_en: string
  }
}

type CuerpoError = { ok: false; error: string }

/**
 * Correos autorizados a emitir licencias (LICENCIAS_EMAILS_PERMITIDOS, separados por coma).
 * Estar autenticado en Supabase NO basta: si el registro público está activo, cualquiera
 * puede crear una cuenta. Sin la variable, el portal no emite licencias.
 */
function emailPermitido(email: string | undefined): boolean {
  const lista = String(process.env.LICENCIAS_EMAILS_PERMITIDOS ?? '')
    .split(/[,;\s]+/)
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
  return !!email && lista.includes(email.toLowerCase())
}

/**
 * Puede emitir quien esté en LICENCIAS_EMAILS_PERMITIDOS (Vercel) o en public.vendedores
 * (Supabase). La tabla solo se edita desde el SQL Editor o con service role, así que
 * nadie se agrega solo desde el navegador.
 */
async function puedeEmitir(supabase: ClienteSupabase, email: string | undefined): Promise<boolean> {
  if (emailPermitido(email)) return true
  const { data, error } = await supabase.rpc('es_vendedor')
  if (error) console.error('[licencias/generar] es_vendedor', error)
  return !error && data === true
}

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

/**
 * Genera y guarda una licencia firmada. El producto es obligatorio: no hay valor por defecto,
 * así una petición sin producto (o con uno mal escrito) no termina en una licencia equivocada.
 * - producto 'dalmata': `.lic` Ed25519, mismo formato que emitir-licencia.mjs.
 * - producto 'smartparking': JWT RS256 que valida software-smartparking (sid 3).
 */
export async function POST(request: Request) {
  try {
    if (!origenValido(request)) {
      return NextResponse.json<CuerpoError>({ ok: false, error: 'Origen no permitido.' }, { status: 403 })
    }
    if (!(request.headers.get('content-type') ?? '').includes('application/json')) {
      return NextResponse.json<CuerpoError>({ ok: false, error: 'Formato no permitido.' }, { status: 415 })
    }

    const supabase = await crearClienteServer()
    const {
      data: { user },
      error: errorAuth,
    } = await supabase.auth.getUser()

    if (errorAuth || !user) {
      return NextResponse.json<CuerpoError>({ ok: false, error: 'Debes iniciar sesión para generar licencias.' }, { status: 401 })
    }

    if (!(await puedeEmitir(supabase, user.email))) {
      return NextResponse.json<CuerpoError>(
        {
          ok: false,
          error:
            'Tu cuenta no está autorizada para emitir licencias. Agrégala a public.vendedores en Supabase o a LICENCIAS_EMAILS_PERMITIDOS en Vercel.',
        },
        { status: 403 },
      )
    }

    let json: unknown
    try {
      json = await request.json()
    } catch {
      return NextResponse.json<CuerpoError>({ ok: false, error: 'El formulario llegó vacío o mal formado.' }, { status: 400 })
    }

    const productoPedido = (json as { producto?: unknown } | null)?.producto
    if (!esProductoLicencia(productoPedido)) {
      return NextResponse.json<CuerpoError>(
        { ok: false, error: 'Elige el producto de la licencia: DalmatianCount MYR o SmartParking.' },
        { status: 400 },
      )
    }
    const producto: Producto = productoPedido

    // Un ID de equipo del otro programa daría una licencia que el cliente nunca podría activar.
    const raw = json as Record<string, unknown>
    const idPegado = String((producto === 'smartparking' ? raw.machineId ?? raw.equipo : raw.equipo) ?? '')
    const cruzado = errorIdDeOtroProducto(producto, idPegado)
    if (cruzado) {
      return NextResponse.json<CuerpoError>({ ok: false, error: cruzado }, { status: 400 })
    }

    if (producto === 'smartparking') {
      return await generarSmartParking(supabase, user.id, json)
    }

    let entrada
    try {
      entrada = parsearEntradaLicencia(json)
    } catch (err) {
      const mensaje = err instanceof Error ? err.message : 'Datos inválidos'
      return NextResponse.json<CuerpoError>({ ok: false, error: mensaje }, { status: 400 })
    }

    let contenido: string
    try {
      const pem = leerPemPrivado()
      if (!esParejaDe(pem, LLAVE_PUBLICA_DALMATA)) {
        console.error('[licencias/generar] DALMATA_LICENCIA_PRIVADA no es la pareja de la llave pública del programa')
        return NextResponse.json<CuerpoError>(
          {
            ok: false,
            error:
              'La llave DALMATA_LICENCIA_PRIVADA de Vercel no corresponde a la que trae DalmatianCount MYR: el programa rechazaría la licencia. No se emitió nada.',
          },
          { status: 500 },
        )
      }
      contenido = firmarLicencia(entrada, pem)
    } catch (err) {
      console.error('[licencias/generar] firma', err)
      return NextResponse.json<CuerpoError>(
        { ok: false, error: 'No se pudo firmar la licencia. Revisa DALMATA_LICENCIA_PRIVADA en el servidor.' },
        { status: 500 },
      )
    }

    const nit = entrada.nit.replace(/\D/g, '')
    const { data, error } = await supabase
      .from('licencias')
      .insert({
        producto: 'dalmata',
        nit,
        razon_social: entrada.razonSocial.trim(),
        equipo_id: entrada.equipo.trim(),
        cupo_usuarios: entrada.usuarios,
        actualizaciones_hasta: entrada.actualizacionesHasta,
        contenido_lic: `${contenido}\n`,
        estado: 'activa',
        creado_por: user.id,
      })
      .select(COLUMNAS)
      .single()

    if (error || !data) return errorGuardado(error)

    return NextResponse.json<CuerpoOk>({
      ok: true,
      producto: 'dalmata',
      contenido: `${contenido}\n`,
      nombreArchivo: `DalmatianCount-${nit || 'cliente'}.lic`,
      licencia: data as CuerpoOk['licencia'],
    })
  } catch (err) {
    // El detalle queda en el log del servidor; al navegador solo un mensaje genérico.
    console.error('[licencias/generar]', err)
    return NextResponse.json<CuerpoError>({ ok: false, error: 'Error inesperado. Intenta de nuevo.' }, { status: 500 })
  }
}

type ClienteSupabase = Awaited<ReturnType<typeof crearClienteServer>>

function errorGuardado(error: unknown) {
  console.error('[licencias/generar] insert', error)
  return NextResponse.json<CuerpoError>(
    {
      ok: false,
      error:
        'La licencia se firmó pero no se guardó en el historial. ¿Aplicaste las migraciones SQL (incluida 20261205_licencias_smartparking.sql) y las políticas RLS?',
    },
    { status: 500 },
  )
}

/** Licencia SmartParking: JWT RS256 con el mismo formato que el backend de MR SmartService. */
async function generarSmartParking(supabase: ClienteSupabase, userId: string, json: unknown) {
  let entrada
  try {
    entrada = parsearEntradaSmartParking(json)
  } catch (err) {
    const mensaje = err instanceof Error ? err.message : 'Datos inválidos'
    return NextResponse.json<CuerpoError>({ ok: false, error: mensaje }, { status: 400 })
  }

  // El id de la fila viaja dentro del token (claim `lic`) para poder rastrearla.
  const id = randomUUID()
  let token: string
  try {
    const pem = leerPemPrivadoSmartParking()
    if (!esParejaDe(pem, LLAVE_PUBLICA_SMARTPARKING)) {
      console.error('[licencias/generar] SMARTPARKING_LICENCIA_PRIVADA no es la pareja de la llave pública del programa')
      return NextResponse.json<CuerpoError>(
        {
          ok: false,
          error:
            'La llave SMARTPARKING_LICENCIA_PRIVADA de Vercel no corresponde a la que trae MR SmartParking: el programa rechazaría la licencia. No se emitió nada.',
        },
        { status: 500 },
      )
    }
    token = firmarLicenciaSmartParking(entrada, { id, privadaPem: pem }).token
  } catch (err) {
    console.error('[licencias/generar] firma smartparking', err)
    return NextResponse.json<CuerpoError>(
      { ok: false, error: 'No se pudo firmar la licencia. Revisa SMARTPARKING_LICENCIA_PRIVADA en el servidor.' },
      { status: 500 },
    )
  }

  const nit = entrada.nit.replace(/\D/g, '')
  const { data, error } = await supabase
    .from('licencias')
    .insert({
      id,
      producto: 'smartparking',
      nit,
      razon_social: entrada.razonSocial,
      equipo_id: entrada.machineId || null,
      cupo_usuarios: entrada.equipos,
      actualizaciones_hasta: null,
      version_max: entrada.versionMax,
      vence_el: entrada.venceEl || null,
      email_cliente: entrada.email || null,
      contenido_lic: token,
      estado: 'activa',
      creado_por: userId,
    })
    .select(COLUMNAS)
    .single()

  if (error || !data) return errorGuardado(error)

  return NextResponse.json<CuerpoOk>({
    ok: true,
    producto: 'smartparking',
    contenido: token,
    nombreArchivo: `SmartParking-${nit || 'cliente'}.txt`,
    licencia: data as CuerpoOk['licencia'],
  })
}
