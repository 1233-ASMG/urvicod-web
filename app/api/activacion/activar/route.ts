import { activar, leerPeticion } from '@/lib/activacion'
import { rutaActivacion } from '@/lib/ruta-activacion'

export const dynamic = 'force-dynamic'

/** El programa manda { producto, clave, equipo, version } y recibe la licencia firmada. */
export const POST = rutaActivacion(async (cuerpo, ipHash) => activar(leerPeticion(cuerpo, true), ipHash))
