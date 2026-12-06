# URVICOD — Sitio web oficial

Página comercial de **URVICOD**: páginas web, software a la medida y chatbots para micro y pequeñas empresas en **Villavicencio, Bogotá y Acacías** (y remoto en Colombia).

- **Contacto:** WhatsApp +57 313 385 8696 · aaronmotta5@gmail.com
- **Portafolio del fundador (Aaron Motta):** https://portafolio-murex-six-43.vercel.app/#presentacion
- **GitHub:** https://github.com/1233-ASMG

## Tecnologías

- [Next.js 16](https://nextjs.org) + React 19 + TypeScript (modo estricto)
- Tailwind CSS v4
- Lucide (iconos)
- Sitio público: cotizador y chat funcionan 100% en el navegador (**costo $0**); el registro de visitas y descargas usa la API de Next + Supabase
- Portal interno `/licencias`: API de Next + Supabase (Auth y tabla `licencias`)

## Cómo ejecutar

```bash
npm install     # instalar dependencias
npm run dev     # desarrollo en http://localhost:3000
npm run build   # compilar producción (debe pasar sin errores)
npm run start   # servir producción
```

Variables de entorno: copia `.env.example` a `.env.local`. El sitio marketing funciona sin secretos. El portal `/licencias` sí requiere Supabase + PEM privada (ver `docs/portal-licencias.md`). **Nunca subas PEM ni service role al repo.**

## Estructura

| Carpeta | Contenido |
|---|---|
| `app/(sitio)/` | Sitio público: inicio, `proyectos/`, `cotizar/`, `privacidad/`, `qr/` (+ layout con encabezado/pie/chat) |
| `app/(portal)/licencias/` | Portal interno de licencias de DalmatianCount MYR y SmartParking, separados por producto (auth Supabase) |
| `app/api/licencias/generar/` | API server-side que firma `.lic` (Ed25519) y guarda historial |
| Esquema SQL | Las migraciones de `licencias`, `vendedores` y RLS están en el repo privado Dalmata-ERP (`supabase/portal-licencias/`) |
| `components/` | Componentes en español: `hero`, `servicios`, `proyectos`, `precios`, `cotizador`, `portal-licencias`, etc. |
| `lib/site-config.ts` | **Único lugar** para editar contacto, WhatsApp, correo, ciudades y redes |
| `lib/catalogo.ts` | **Único lugar** para editar precios públicos (COP) y paquetes |
| `lib/licencia-firma.ts` | Canonicalización + firma compatible con Dalmata-ERP |
| `public/` | Favicon SVG y recursos estáticos |
| `docs/portal-licencias.md` | Env vars de Vercel, migración SQL y guía rápida del vendedor |
| `docs/visitas-y-descargas.md` | Registro de visitas, bloqueo de IPs y contador de descargas (cuadros de administrador en `/licencias`) |

## Cómo editar lo más común

- **Precios:** edita `lib/catalogo.ts` (se actualiza la sección Precios y el Cotizador).
- **WhatsApp/correo/ciudades:** edita `lib/site-config.ts`.
- **Facebook:** la página oficial ya está conectada en `facebook` dentro de `lib/site-config.ts` y se muestra en el pie de página.
- **App Servicios Técnicos / Play Store:** edita `apps.serviciosTecnicos` en `lib/site-config.ts`, o define `NEXT_PUBLIC_PLAY_STORE_URL` cuando esté publicada.
- **DalmatianCount MYR / instalador:** apunta al Release `dalmatiancount-v0.1.2` del repositorio público [Instaladores](https://github.com/1233-ASMG/Instaladores) (el código de Dalmata-ERP es privado, por eso no se descarga desde ahí); cambia `apps.dalmatianCount.urlInstalador` en `lib/site-config.ts` o `NEXT_PUBLIC_DALMATIAN_INSTALLER_URL` para otra versión.
- **SmartParking / instalador:** apunta al Release `smartparking-v0.5.2` del repositorio público Instaladores; cambia `apps.smartParking.urlInstalador` o `NEXT_PUBLIC_SMARTPARKING_INSTALLER_URL`.
- **Pruebas de licencias:** `npm run test:licencia`, `npm run test:licencia-smartparking` (con el repo de SmartParking al lado o en `SMARTPARKING_DIR`) y `npm run test:productos`.
- **Textos del chatbot:** edita las `reglas` en `components/chat-asistente.tsx`.

## Seguridad (OWASP)

- Cabeceras HTTP seguras en `next.config.ts` (CSP, HSTS, X-Frame-Options, etc.).
- Sin secretos en el frontend; `.env*.local` está en `.gitignore`.
- TypeScript estricto, sin `ignoreBuildErrors` (no se ocultan errores).
- Datos del cotizador validados y limitados; consentimiento Ley 1581 de 2012.
- No se guardan mensajes del chat ni datos en servidores propios.
- Portal `/licencias`: solo emiten las cuentas de `public.vendedores` (Supabase); antes de firmar comprueba que la llave privada sea la pareja de la que trae cada programa; la API valida el `Origin` y no devuelve detalles internos; RLS limita la tabla a `public.vendedores`.
- Dependencias: `npm audit` en 0 (Next.js 16.5.0 corrige RCE críticas de 16.4.x).

## Privacidad

El cotizador envía el resumen por WhatsApp/correo del propio cliente y el asistente responde por reglas localmente. Detalle en `/privacidad`.

## Despliegue en Vercel

1. Repo: `1233-ASMG/urvicod-web`.
2. Framework: Next.js (autodetectado).
3. Para el portal de licencias, pega en *Settings → Environment Variables* las claves listadas en `docs/portal-licencias.md` (`NEXT_PUBLIC_SUPABASE_*`, `DALMATA_LICENCIA_PRIVADA`, `SMARTPARKING_LICENCIA_PRIVADA`). La service role **no** hace falta.
4. Aplica en orden las migraciones del repo privado Dalmata-ERP (`supabase/portal-licencias/`) en el SQL Editor de Supabase, crea los vendedores en Auth, agrégalos a `public.vendedores` y desactiva el registro público.
5. Deploy. Sitio: `*.vercel.app` (o dominio propio). Portal: `/licencias`.

## Versionamiento

- Ramas: `main` (producción) y ramas por bloque/función.
- Commits en español con prefijos: `feat:`, `fix:`, `docs:`, `style:`, `chore:`.
- Versiones con tags: `v0.1.0` (setup), `v1.0.0` (primer despliegue).

## Pendientes de marca

El logo es una recreación SVG propia basada en el diseño aportado. Antes de registrar la marca o invertir en publicidad, realizar la búsqueda oficial de antecedentes en la SIC (SIPI), clases 9, 35 y 42: en internet existen nombres similares (UruCod/UruCode en Uruguay, Urvicom en Colombia).
