import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { PortalLicencias } from '@/components/portal-licencias'
import { ipDelVisitante } from '@/lib/visitante'

export const metadata: Metadata = {
  title: 'Portal de licencias',
  description: 'Generación de licencias DalmatianCount MYR para el equipo vendedor URVICOD.',
  robots: { index: false, follow: false },
}

/** Ruta interna /licencias — requiere cuenta Supabase Auth. */
export default async function PaginaLicencias() {
  // La IP del propio administrador, para marcarla en el panel de visitas y no bloquearla por error.
  const miIp = ipDelVisitante(await headers())
  return <PortalLicencias miIp={miIp} />
}
