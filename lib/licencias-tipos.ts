/** Fila de historial tal como la expone la tabla `public.licencias`. */
export type LicenciaFila = {
  id: string
  creado_en: string
  nit: string
  razon_social: string
  equipo_id: string
  cupo_usuarios: number
  actualizaciones_hasta: string
  contenido_lic: string
  estado: 'activa' | 'revocada' | string
  creado_por?: string
}
