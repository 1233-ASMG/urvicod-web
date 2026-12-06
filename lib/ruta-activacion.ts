/**
 * Envoltura común de /api/activacion/*: solo JSON pequeño, sin cookies ni CORS
 * (los programas llaman desde Node, no desde un navegador), y errores sin detalles internos.
 */
import { NextResponse } from 'next/server'
import { ErrorActivacion, hashIp } from './activacion'

const TAMANO_MAXIMO = 2048

export function rutaActivacion(manejar: (cuerpo: unknown, ipHash: string) => Promise<Record<string, unknown>>) {
  return async function POST(request: Request) {
    const sinCache = { 'Cache-Control': 'no-store' }
    try {
      if (!(request.headers.get('content-type') ?? '').includes('application/json')) {
        return NextResponse.json({ ok: false, error: 'Formato no permitido.' }, { status: 415, headers: sinCache })
      }
      const texto = await request.text()
      if (texto.length > TAMANO_MAXIMO) {
        return NextResponse.json({ ok: false, error: 'Petición demasiado grande.' }, { status: 413, headers: sinCache })
      }
      let cuerpo: unknown
      try {
        cuerpo = JSON.parse(texto)
      } catch {
        return NextResponse.json({ ok: false, error: 'Petición mal formada.' }, { status: 400, headers: sinCache })
      }
      const resultado = await manejar(cuerpo, hashIp(request))
      return NextResponse.json({ ok: true, ...resultado }, { headers: sinCache })
    } catch (err) {
      if (err instanceof ErrorActivacion) {
        return NextResponse.json({ ok: false, codigo: err.codigo, error: err.message }, { status: err.estado, headers: sinCache })
      }
      console.error('[activacion]', err)
      return NextResponse.json(
        { ok: false, codigo: 'error', error: 'No se pudo completar la operación. Intenta más tarde o usa la activación manual.' },
        { status: 500, headers: sinCache },
      )
    }
  }
}
