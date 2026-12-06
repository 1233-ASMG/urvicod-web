/**
 * Activación en línea (plan B). Lo usan las rutas /api/activacion/* que llaman los programas.
 *
 * - El servidor habla con Supabase como rol anon (sin sesión) y se autoriza con
 *   LICENCIAS_API_SECRETO: las funciones api_* comparan su SHA-256 con config_privada.
 * - La IP no se guarda en claro: solo un HMAC con el secreto, para el límite de intentos.
 * - La firma usa las mismas funciones y llaves que el portal manual.
 */
import { createHmac, randomUUID } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'
import { firmarLicencia, leerPemPrivado } from './licencia-firma'
import { firmarLicenciaSmartParking, leerPemPrivadoSmartParking } from './licencia-smartparking'
import { LLAVE_PUBLICA_DALMATA, LLAVE_PUBLICA_SMARTPARKING, esParejaDe } from './llaves-publicas'
import { claveValida, normalizarClave, productoDeClave } from './claves-producto'
import { esProductoLicencia, type ProductoLicencia } from './licencias-tipos'
import { supabaseAnonKey, supabaseUrl } from './supabase/env'

export class ErrorActivacion extends Error {
  constructor(
    public readonly codigo: string,
    mensaje: string,
    public readonly estado = 400,
  ) {
    super(mensaje)
  }
}

/** Mensajes para el cliente final: claros y sin detalles internos. */
const MENSAJES: Record<string, string> = {
  clave_invalida: 'La clave de producto no es válida para este programa. Revísala letra por letra.',
  clave_anulada: 'Esta clave de producto fue anulada. Comunícate con URVICOD.',
  clave_en_otro_equipo:
    'Esta clave ya está activa en otro computador. Libérala desde ese equipo (Control → Licencia) o pide a URVICOD que autorice el traslado.',
  limite_traslados: 'Esta clave ya usó los cambios de computador permitidos este año. Pide a URVICOD que autorice el traslado.',
  demasiados_intentos: 'Demasiados intentos seguidos. Espera 15 minutos e intenta de nuevo.',
}

const ID_EQUIPO: Record<ProductoLicencia, RegExp> = {
  dalmata: /^[0-9a-f]{32}$/,
  smartparking: /^[0-9A-F]{16}$/,
}

function secreto(): string {
  const valor = process.env.LICENCIAS_API_SECRETO?.trim()
  if (!valor || valor.length < 32) {
    throw new ErrorActivacion('no_configurado', 'La activación en línea no está disponible. Usa la activación manual.', 503)
  }
  return valor
}

function cliente() {
  return createClient(supabaseUrl(), supabaseAnonKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

/** HMAC de la IP: sirve para contar intentos sin guardar la IP. */
export function hashIp(request: Request): string {
  // En Vercel x-forwarded-for lo fija el proxy; el primer valor es la IP del cliente.
  const ip = (request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for')?.split(',')[0] || 'sin-ip').trim()
  return createHmac('sha256', secreto()).update(ip).digest('hex').slice(0, 32)
}

export type PeticionPrograma = { producto: ProductoLicencia; clave: string; equipo: string; version: string }

/** Valida el cuerpo que manda el programa. La clave es opcional solo para verificar. */
export function leerPeticion(cuerpo: unknown, claveObligatoria: boolean): PeticionPrograma {
  const raw = (cuerpo && typeof cuerpo === 'object' ? cuerpo : {}) as Record<string, unknown>
  const producto = raw.producto
  if (!esProductoLicencia(producto)) throw new ErrorActivacion('peticion', 'Producto no válido')
  const equipo = String(raw.equipo ?? '').trim()
  if (!ID_EQUIPO[producto].test(equipo)) throw new ErrorActivacion('peticion', 'El ID del equipo no es válido')
  const version = String(raw.version ?? '').trim().slice(0, 20)
  const clave = raw.clave ? normalizarClave(String(raw.clave)) : ''
  if (claveObligatoria || clave) {
    if (!claveValida(clave) || productoDeClave(clave) !== producto) {
      throw new ErrorActivacion('clave_invalida', MENSAJES.clave_invalida)
    }
  }
  return { producto, clave, equipo, version }
}

type RespuestaActivar = {
  ok: boolean
  error?: string
  activacion_id?: string
  licencia?: string | null
  nit?: string
  razon_social?: string
  email_cliente?: string | null
  cupo_usuarios?: number
  actualizaciones_hasta?: string | null
  version_max?: number | null
}

function errorDeRespuesta(codigo: string | undefined): ErrorActivacion {
  const c = codigo ?? 'error'
  const estado = c === 'demasiados_intentos' ? 429 : c === 'clave_en_otro_equipo' || c === 'limite_traslados' ? 409 : 400
  return new ErrorActivacion(c, MENSAJES[c] ?? 'No se pudo completar la activación.', estado)
}

function firmar(p: PeticionPrograma, r: RespuestaActivar, licenciaId: string): string {
  if (p.producto === 'dalmata') {
    const pem = leerPemPrivado()
    if (!esParejaDe(pem, LLAVE_PUBLICA_DALMATA)) throw new Error('DALMATA_LICENCIA_PRIVADA no es la pareja de la llave del programa')
    return firmarLicencia({
      equipo: p.equipo,
      nit: String(r.nit),
      razonSocial: String(r.razon_social),
      usuarios: Number(r.cupo_usuarios),
      actualizacionesHasta: String(r.actualizaciones_hasta),
    }, pem)
  }
  const pem = leerPemPrivadoSmartParking()
  if (!esParejaDe(pem, LLAVE_PUBLICA_SMARTPARKING)) throw new Error('SMARTPARKING_LICENCIA_PRIVADA no es la pareja de la llave del programa')
  return firmarLicenciaSmartParking({
    machineId: p.equipo,
    nit: String(r.nit),
    razonSocial: String(r.razon_social),
    email: String(r.email_cliente ?? ''),
    versionMax: Number(r.version_max),
    equipos: Number(r.cupo_usuarios),
    venceEl: '',
  }, { privadaPem: pem, id: licenciaId }).token
}

/** Activa la clave en el equipo y devuelve la licencia (nueva, o la misma si reinstala). */
export async function activar(p: PeticionPrograma, ipHash: string): Promise<{ licencia: string }> {
  const s = secreto()
  const db = cliente()
  const { data, error } = await db.rpc('api_activar', {
    p_secreto: s, p_clave: p.clave, p_producto: p.producto, p_equipo: p.equipo, p_version: p.version, p_ip_hash: ipHash,
  })
  if (error) throw new Error(`api_activar: ${error.message}`)
  const r = data as RespuestaActivar
  if (!r?.ok) throw errorDeRespuesta(r?.error)
  if (r.licencia) return { licencia: r.licencia.trim() }

  const licenciaId = randomUUID()
  const licencia = firmar(p, r, licenciaId)
  const guardado = await db.rpc('api_guardar_licencia', {
    p_secreto: s, p_activacion_id: r.activacion_id, p_licencia_id: licenciaId, p_contenido: licencia,
  })
  if (guardado.error) throw new Error(`api_guardar_licencia: ${guardado.error.message}`)
  return { licencia }
}

export async function liberar(p: PeticionPrograma, ipHash: string): Promise<void> {
  const { data, error } = await cliente().rpc('api_liberar', {
    p_secreto: secreto(), p_clave: p.clave, p_producto: p.producto, p_equipo: p.equipo, p_ip_hash: ipHash,
  })
  if (error) throw new Error(`api_liberar: ${error.message}`)
  const r = data as { ok: boolean; error?: string }
  if (!r?.ok) throw errorDeRespuesta(r?.error)
}

export type EstadoRemoto = { estado: 'vigente' | 'liberada' | 'anulada' | 'desconocida'; motivo?: string | null }

export async function verificar(p: PeticionPrograma, ipHash: string): Promise<EstadoRemoto> {
  const { data, error } = await cliente().rpc('api_verificar', {
    p_secreto: secreto(), p_producto: p.producto, p_equipo: p.equipo, p_clave: p.clave, p_ip_hash: ipHash,
  })
  if (error) throw new Error(`api_verificar: ${error.message}`)
  const r = data as { ok: boolean; error?: string; estado?: EstadoRemoto['estado']; motivo?: string | null }
  if (!r?.ok) throw errorDeRespuesta(r?.error)
  return { estado: r.estado ?? 'desconocida', motivo: r.motivo ?? null }
}
