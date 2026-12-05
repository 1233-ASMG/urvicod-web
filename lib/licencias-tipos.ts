/** Fila de historial tal como la expone la tabla `public.licencias`. */
export type LicenciaFila = {
  id: string
  creado_en: string
  /** 'dalmata' (por defecto en filas antiguas) o 'smartparking'. */
  producto?: ProductoLicencia | string
  nit: string
  razon_social: string
  equipo_id: string | null
  cupo_usuarios: number
  actualizaciones_hasta: string | null
  version_max?: number | null
  vence_el?: string | null
  contenido_lic: string
  estado: 'activa' | 'revocada' | string
  creado_por?: string
}

/** Productos que emite el portal. Cada uno tiene su propio formato de licencia y su propia llave. */
export type ProductoLicencia = 'dalmata' | 'smartparking'

export const PRODUCTOS_LICENCIA: readonly ProductoLicencia[] = ['dalmata', 'smartparking']

export const NOMBRE_PRODUCTO_LICENCIA: Record<ProductoLicencia, string> = {
  dalmata: 'DalmatianCount MYR',
  smartparking: 'SmartParking',
}

export function esProductoLicencia(valor: unknown): valor is ProductoLicencia {
  return valor === 'dalmata' || valor === 'smartparking'
}

/**
 * Cada programa muestra un ID de equipo con formato distinto:
 * - DalmatianCount MYR: 32 caracteres hex (sha256 recortado, `idEquipo` en Dalmata-ERP).
 * - SmartParking: 16 caracteres hex (`getMachineId` en software-smartparking).
 * Sirve para rechazar un ID pegado en el producto equivocado.
 */
export function productoDelIdEquipo(id: string): ProductoLicencia | null {
  const limpio = id.trim()
  if (/^[0-9a-f]{32}$/i.test(limpio)) return 'dalmata'
  if (/^[0-9a-f]{16}$/i.test(limpio)) return 'smartparking'
  return null
}

/**
 * Mensaje de error si el ID de equipo pertenece al otro programa; null si está bien
 * (o si no se reconoce el formato: ese caso lo valida el parser de cada producto).
 */
export function errorIdDeOtroProducto(producto: ProductoLicencia, id: string): string | null {
  const detectado = productoDelIdEquipo(id)
  if (!detectado || detectado === producto) return null
  return detectado === 'smartparking'
    ? 'Ese ID tiene 16 caracteres: es un Machine ID de SmartParking. Cambia el producto a SmartParking o pide al cliente el ID de DalmatianCount MYR (32 caracteres).'
    : 'Ese ID tiene 32 caracteres: es el ID de equipo de DalmatianCount MYR. Cambia el producto a DalmatianCount MYR o pide al cliente el Machine ID de SmartParking (16 caracteres).'
}
