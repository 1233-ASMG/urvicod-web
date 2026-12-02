'use client'

import { createBrowserClient } from '@supabase/ssr'
import { supabaseAnonKey, supabaseUrl } from '@/lib/supabase/env'

/** Cliente Supabase para el navegador (Auth + lecturas RLS). */
export function crearClienteBrowser() {
  return createBrowserClient(supabaseUrl(), supabaseAnonKey())
}
