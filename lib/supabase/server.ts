import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { supabaseAnonKey, supabaseServiceRoleKey, supabaseUrl } from '@/lib/supabase/env'

/** Cliente con la sesión del usuario (cookies). Usar en Route Handlers / Server Components. */
export async function crearClienteServer() {
  const jar = await cookies()
  return createServerClient(supabaseUrl(), supabaseAnonKey(), {
    cookies: {
      getAll() {
        return jar.getAll()
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            jar.set(name, value, options)
          }
        } catch {
          // En Server Components las cookies son de solo lectura; el middleware las refresca.
        }
      },
    },
  })
}

/**
 * Cliente con service role (bypassa RLS). Solo en el servidor, nunca en el cliente.
 * Se usa para insertar el historial tras firmar si hace falta un fallback.
 */
export function crearClienteServiceRole() {
  return createClient(supabaseUrl(), supabaseServiceRoleKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
