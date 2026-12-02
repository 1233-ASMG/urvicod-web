import { NextResponse } from 'next/server'
import { firmarLicencia, parsearEntradaLicencia } from '@/lib/licencia-firma'
import { crearClienteServer } from '@/lib/supabase/server'

export const runtime = 'nodejs'

type CuerpoOk = {
  ok: true
  contenido: string
  nombreArchivo: string
  licencia: {
    id: string
    nit: string
    razon_social: string
    equipo_id: string
    cupo_usuarios: number
    actualizaciones_hasta: string
    estado: string
    creado_en: string
  }
}

type CuerpoError = { ok: false; error: string }

/** Genera y guarda una licencia firmada Ed25519 (mismo formato que emitir-licencia.mjs). */
export async function POST(request: Request) {
  try {
    const supabase = await crearClienteServer()
    const {
      data: { user },
      error: errorAuth,
    } = await supabase.auth.getUser()

    if (errorAuth || !user) {
      return NextResponse.json<CuerpoError>({ ok: false, error: 'Debes iniciar sesión para generar licencias.' }, { status: 401 })
    }

    let json: unknown
    try {
      json = await request.json()
    } catch {
      return NextResponse.json<CuerpoError>({ ok: false, error: 'El formulario llegó vacío o mal formado.' }, { status: 400 })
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
      contenido = firmarLicencia(entrada)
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
        nit,
        razon_social: entrada.razonSocial.trim(),
        equipo_id: entrada.equipo.trim(),
        cupo_usuarios: entrada.usuarios,
        actualizaciones_hasta: entrada.actualizacionesHasta,
        contenido_lic: `${contenido}\n`,
        estado: 'activa',
        creado_por: user.id,
      })
      .select(
        'id, nit, razon_social, equipo_id, cupo_usuarios, actualizaciones_hasta, estado, creado_en',
      )
      .single()

    if (error || !data) {
      console.error('[licencias/generar] insert', error)
      return NextResponse.json<CuerpoError>(
        {
          ok: false,
          error:
            'La licencia se firmó pero no se guardó en el historial. ¿Aplicaste la migración SQL y las políticas RLS?',
        },
        { status: 500 },
      )
    }

    const slug = nit || 'cliente'
    const respuesta: CuerpoOk = {
      ok: true,
      contenido: `${contenido}\n`,
      nombreArchivo: `dalmata-${slug}.lic`,
      licencia: {
        id: data.id,
        nit: data.nit,
        razon_social: data.razon_social,
        equipo_id: data.equipo_id,
        cupo_usuarios: data.cupo_usuarios,
        actualizaciones_hasta: data.actualizaciones_hasta,
        estado: data.estado,
        creado_en: data.creado_en,
      },
    }
    return NextResponse.json(respuesta)
  } catch (err) {
    console.error('[licencias/generar]', err)
    const mensaje = err instanceof Error ? err.message : 'Error inesperado'
    return NextResponse.json<CuerpoError>({ ok: false, error: mensaje }, { status: 500 })
  }
}
