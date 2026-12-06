import { leerPeticion, liberar } from '@/lib/activacion'
import { rutaActivacion } from '@/lib/ruta-activacion'

export const dynamic = 'force-dynamic'

/** El programa libera su clave antes de pasarla a otro computador. */
export const POST = rutaActivacion(async (cuerpo, ipHash) => {
  await liberar(leerPeticion(cuerpo, true), ipHash)
  return {}
})
