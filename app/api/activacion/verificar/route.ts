import { leerPeticion, verificar } from '@/lib/activacion'
import { rutaActivacion } from '@/lib/ruta-activacion'

export const dynamic = 'force-dynamic'

/** Revisión periódica: vigente | liberada | anulada | desconocida. */
export const POST = rutaActivacion(async (cuerpo, ipHash) => verificar(leerPeticion(cuerpo, false), ipHash))
