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
5. `SUPABASE_SERVICE_ROLE_KEY`: **no la configures**. El flujo actual no la usa y, si se filtra, salta todas las políticas RLS (principio de mínimo privilegio).
6. `LICENCIAS_EMAILS_PERMITIDOS` = correos de los vendedores separados por coma. **Obligatoria**: sin ella el portal no emite licencias.
7. `DALMATA_LICENCIA_PRIVADA` = contenido PEM de la llave **privada** Ed25519 (la misma que usas con `emitir-licencia.mjs`). En Vercel puedes pegar el PEM multilínea o una sola línea con `\n`.

No subas el PEM ni el service role al repo. `.gitignore` ya ignora `*.pem` y `.env*.local`.

## Aplicar la base de datos

1. Supabase → SQL Editor → pegar `supabase/migrations/20261202_licencias.sql` → Run.
2. Pegar también `supabase/migrations/20261204_licencias_vendedores.sql` → Run. Restringe la tabla a la lista `public.vendedores` (antes cualquier usuario autenticado podía leer todas las licencias).
3. Authentication → Users → Invite / Create user(s) para vendedores, y agrega cada uno a `public.vendedores`:
   `insert into public.vendedores (user_id) values ('<uuid del usuario>');`
4. **Obligatorio**: desactiva el registro público (Authentication → Providers → Email → *Allow new users to sign up* en off).

## Uso vendedor (3 pasos)

1. El cliente envía el **ID de equipo** desde el programa.
2. En `/licencias` pegas ID, NIT, razón social, cupo y “actualizaciones hasta” → **Generar**.
3. **Copiar** o **Descargar** el `.lic` y enviárselo (WhatsApp, correo o USB).

## Notas de seguridad

- La página va con `robots: noindex`.
- RLS: autenticados leen el historial; insertan/actualizan solo filas propias.
- La firma ocurre solo en el servidor Node (`runtime = 'nodejs'`).
- El escritorio sigue verificando offline con la llave pública; no consulta Supabase.
