import type { NextRequest } from 'next/server'
import { actualizarSesion } from '@/lib/supabase/middleware'

export async function middleware(request: NextRequest) {
  return actualizarSesion(request)
}

export const config = {
  matcher: [
    /*
     * Refresca sesión en páginas y API del portal.
     * Omite estáticos de Next/_next/image e iconos.
     */
    '/licencias/:path*',
    '/api/licencias/:path*',
  ],
}
