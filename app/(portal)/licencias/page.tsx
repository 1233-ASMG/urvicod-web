import type { Metadata } from 'next'
import { PortalLicencias } from '@/components/portal-licencias'

export const metadata: Metadata = {
  title: 'Portal de licencias',
  description: 'Generación de licencias DalmatianCount MYR para el equipo vendedor URVICOD.',
  robots: { index: false, follow: false },
}

/** Ruta interna /licencias — requiere cuenta Supabase Auth. */
export default function PaginaLicencias() {
  return <PortalLicencias />
}
