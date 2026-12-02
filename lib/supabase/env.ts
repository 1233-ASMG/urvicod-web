/**
 * Lectura de variables Supabase.
 * En el cliente solo se usan las NEXT_PUBLIC_*.
 * En el servidor se aceptan también SUPABASE_URL / SUPABASE_ANON_KEY.
 */

function primeraDefinida(...valores: Array<string | undefined>): string | undefined {
  for (const valor of valores) {
    const limpio = valor?.trim()
    if (limpio) return limpio
  }
  return undefined
}

export function supabaseUrlOpcional(): string | undefined {
  return primeraDefinida(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_URL)
}

export function supabaseAnonKeyOpcional(): string | undefined {
  return primeraDefinida(
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    process.env.SUPABASE_ANON_KEY,
  )
}

export function supabaseUrl(): string {
  const url = supabaseUrlOpcional()
  if (!url) {
    throw new Error('Falta SUPABASE_URL o NEXT_PUBLIC_SUPABASE_URL')
  }
  return url
}

export function supabaseAnonKey(): string {
  const key = supabaseAnonKeyOpcional()
  if (!key) {
    throw new Error('Falta SUPABASE_ANON_KEY / NEXT_PUBLIC_SUPABASE_ANON_KEY / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY')
  }
  return key
}

export function supabaseServiceRoleKey(): string {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (!key) {
    throw new Error('Falta SUPABASE_SERVICE_ROLE_KEY (solo servidor)')
  }
  return key
}

/** En el bundle del cliente solo cuentan las NEXT_PUBLIC_*. */
export function supabaseConfiguradoEnCliente(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()),
  )
}
