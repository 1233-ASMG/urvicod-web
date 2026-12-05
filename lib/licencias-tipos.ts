/** Fila de historial tal como la expone la tabla `public.licencias`. */
export type LicenciaFila = {
  id: string
  creado_en: string
  /** 'dalmata' (por defecto en filas antiguas) o 'smartparking'. */
  producto?: 'dalmata' | 'smartparking' | string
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
