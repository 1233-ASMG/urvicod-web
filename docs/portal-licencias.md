# Portal de licencias (`/licencias`)

Interfaz interna para emitir archivos `.lic` de **DalmatianCount MYR** (mismo formato offline Ed25519 que `tools/emitir-licencia.mjs` en Dalmata-ERP).

## Rutas y archivos

| Qué | Dónde |
|---|---|
| UI vendedor | `/licencias` → `app/(portal)/licencias/page.tsx`, `components/portal-licencias.tsx` |
| API firmar + guardar | `POST /api/licencias/generar` → `app/api/licencias/generar/route.ts` |
| Firma | `lib/licencia-firma.ts` |
| Migración SQL + RLS | `supabase/migrations/20261202_licencias.sql` |

## Qué debe pegar Aaron en Vercel (Environment Variables)

**Públicas (Production + Preview si usas el portal en previews):**

1. `NEXT_PUBLIC_SUPABASE_URL` = `https://wvxzlmnnmqboavxhppml.supabase.co`
2. `NEXT_PUBLIC_SUPABASE_ANON_KEY` = anon/publishable key del proyecto  
   (o `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` si prefieres ese nombre)

**Solo servidor (nunca `NEXT_PUBLIC_`):**

3. `SUPABASE_URL` = misma URL (opcional si ya está la NEXT_PUBLIC_)
4. `SUPABASE_ANON_KEY` = misma anon/publishable (opcional si ya está la NEXT_PUBLIC_)
5. `SUPABASE_SERVICE_ROLE_KEY` = service role del proyecto (reservada; no hace falta en el flujo MVP actual, pero déjala lista para soporte)
6. `DALMATA_LICENCIA_PRIVADA` = contenido PEM de la llave **privada** Ed25519 (la misma que usas con `emitir-licencia.mjs`). En Vercel puedes pegar el PEM multilínea o una sola línea con `\n`.

No subas el PEM ni el service role al repo. `.gitignore` ya ignora `*.pem` y `.env*.local`.

## Aplicar la base de datos

1. Supabase → SQL Editor → pegar `supabase/migrations/20261202_licencias.sql` → Run.
2. Authentication → Users → Invite / Create user(s) para vendedores.
3. Desactiva el registro público si el portal es solo interno (Authentication → Providers / settings).

## Uso vendedor (3 pasos)

1. El cliente envía el **ID de equipo** desde el programa.
2. En `/licencias` pegas ID, NIT, razón social, cupo y “actualizaciones hasta” → **Generar**.
3. **Copiar** o **Descargar** el `.lic` y enviárselo (WhatsApp, correo o USB).

## Notas de seguridad

- La página va con `robots: noindex`.
- RLS: autenticados leen el historial; insertan/actualizan solo filas propias.
- La firma ocurre solo en el servidor Node (`runtime = 'nodejs'`).
- El escritorio sigue verificando offline con la llave pública; no consulta Supabase.
