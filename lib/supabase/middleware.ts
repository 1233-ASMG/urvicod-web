import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { supabaseAnonKey, supabaseUrl } from '@/lib/supabase/env'

/** Refresca la sesión de Auth en cada request (recomendado por @supabase/ssr). */
export async function actualizarSesion(request: NextRequest) {
  let response = NextResponse.next({ request })

  try {
    const supabase = createServerClient(supabaseUrl(), supabaseAnonKey(), {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value)
          }
          response = NextResponse.next({ request })
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options)
          }
        },
      },
    })
    await supabase.auth.getUser()
  } catch {
    // Sin env vars de Supabase el sitio público sigue funcionando.
  }

  return response
}
