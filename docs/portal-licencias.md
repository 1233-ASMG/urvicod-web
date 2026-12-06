# Portal de licencias (`/licencias`)

Interfaz interna para emitir licencias de dos programas distintos. Cada uno tiene su formato, su llave y su color en el portal:

| Software | Color | Licencia | ID que envía el cliente | Llave en Vercel |
|---|---|---|---|---|
| **DalmatianCount MYR** | azul | archivo `.lic` (Ed25519, igual que `tools/emitir-licencia.mjs` de Dalmata-ERP) | ID de equipo: **32** caracteres | `DALMATA_LICENCIA_PRIVADA` |
| **SmartParking** | ámbar | código de activación (JWT RS256, issuer `mrsmartservice`, `sid` 3) | Machine ID: **16** caracteres (opcional) | `SMARTPARKING_LICENCIA_PRIVADA` |

El portal no deja mezclarlos: la API exige el producto (no hay valor por defecto) y rechaza un ID con el formato del otro programa. `npm run test:productos` lo verifica.

## Rutas y archivos

| Qué | Dónde |
|---|---|
| UI vendedor | `/licencias` → `app/(portal)/licencias/page.tsx`, `components/portal-licencias.tsx` |
| API firmar + guardar | `POST /api/licencias/generar` → `app/api/licencias/generar/route.ts` |
| Firma | `lib/licencia-firma.ts` |
| Migración SQL + RLS | Repo privado Dalmata-ERP → `supabase/portal-licencias/` |

## Qué debe pegar Aaron en Vercel (Environment Variables)

**Públicas (Production + Preview si usas el portal en previews):**

1. `NEXT_PUBLIC_SUPABASE_URL` = `https://TU_PROYECTO.supabase.co`
2. `NEXT_PUBLIC_SUPABASE_ANON_KEY` = anon/publishable key del proyecto  
   (o `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` si prefieres ese nombre)

**Solo servidor (nunca `NEXT_PUBLIC_`):**

3. `SUPABASE_URL` = misma URL (opcional si ya está la NEXT_PUBLIC_)
4. `SUPABASE_ANON_KEY` = misma anon/publishable (opcional si ya está la NEXT_PUBLIC_)
5. `SUPABASE_SERVICE_ROLE_KEY`: **no la configures**. El flujo actual no la usa y, si se filtra, salta todas las políticas RLS (principio de mínimo privilegio).
6. Quién puede emitir: cualquier cuenta que esté en la tabla `public.vendedores` de Supabase (`insert into public.vendedores (user_id) values ('<uuid de auth.users>');`) **o** en `LICENCIAS_EMAILS_PERMITIDOS` (correos separados por coma, en Vercel). Basta con una de las dos.
   Antes de firmar, el portal comprueba que cada llave privada sea la pareja de la pública que trae el programa (`lib/llaves-publicas.ts`). Si no lo es, no emite nada y lo dice: así nunca sale una licencia que el programa rechazaría.
7. `DALMATA_LICENCIA_PRIVADA` = contenido PEM de la llave **privada** Ed25519 (la misma que usas con `emitir-licencia.mjs`). En Vercel puedes pegar el PEM multilínea o una sola línea con `\n`.

No subas el PEM ni el service role al repo. `.gitignore` ya ignora `*.pem` y `.env*.local`.

## Aplicar la base de datos

1. Supabase → SQL Editor → pegar `20261202_licencias.sql` (repo privado Dalmata-ERP, `supabase/portal-licencias/`) → Run.
2. Pegar también `20261204_licencias_vendedores.sql`, `20261205_licencias_smartparking.sql` y `20261206_es_vendedor_sin_anon.sql` → Run. Restringe la tabla a la lista `public.vendedores` (antes cualquier usuario autenticado podía leer todas las licencias).
3. Authentication → Users → Invite / Create user(s) para vendedores, y agrega cada uno a `public.vendedores`:
   `insert into public.vendedores (user_id) values ('<uuid del usuario>');`
4. **Obligatorio**: desactiva el registro público (Authentication → Providers → Email → *Allow new users to sign up* en off).

## Uso vendedor (3 pasos)

1. El cliente instala el programa (Proyectos → Descargar) y te envía el ID que muestra en la pantalla de activación.
2. En `/licencias` eliges la tarjeta del software (**DalmatianCount MYR** o **SmartParking**), pegas el ID y los datos → **Generar licencia de …**. Si el ID es del otro programa, el portal lo avisa y no genera.
3. **Copiar** o **Descargar** y enviárselo (WhatsApp, correo o USB):
   - DalmatianCount MYR: el cliente carga el archivo `DalmatianCount-<NIT>.lic`.
   - SmartParking: el cliente pega el código en *Activar licencia* (`SmartParking-<NIT>.txt`).

El historial muestra el software de cada licencia y se filtra con las pestañas *Todas / DalmatianCount MYR / SmartParking*.

## Notas de seguridad

- La página va con `robots: noindex`.
- RLS: autenticados leen el historial; insertan/actualizan solo filas propias.
- La firma ocurre solo en el servidor Node (`runtime = 'nodejs'`).
- El escritorio sigue verificando offline con la llave pública; no consulta Supabase.
