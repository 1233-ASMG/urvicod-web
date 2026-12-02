# URVICOD — Sitio web oficial

Página comercial de **URVICOD**: páginas web, software a la medida y chatbots para micro y pequeñas empresas en **Villavicencio, Bogotá y Acacías** (y remoto en Colombia).

- **Contacto:** WhatsApp +57 313 385 8696 · aaronmotta5@gmail.com
- **Portafolio del fundador (Aaron Motta):** https://portafolio-murex-six-43.vercel.app/#presentacion
- **GitHub:** https://github.com/1233-ASMG

## Tecnologías

- [Next.js 16](https://nextjs.org) + React 19 + TypeScript (modo estricto)
- Tailwind CSS v4
- Lucide (iconos)
- Sin backend en Fase 1: cotizador y chat funcionan 100% en el navegador (**costo $0**)

## Cómo ejecutar

```bash
npm install     # instalar dependencias
npm run dev     # desarrollo en http://localhost:3000
npm run build   # compilar producción (debe pasar sin errores)
npm run start   # servir producción
```

Variables de entorno: copia `.env.example` a `.env.local` solo si necesitas cambiar `NEXT_PUBLIC_SITE_URL` o la URL de Play Store (`NEXT_PUBLIC_PLAY_STORE_URL`). **No se requieren claves secretas en esta fase.**

## Estructura

| Carpeta | Contenido |
|---|---|
| `app/` | Rutas y layout compartido: inicio (`page.tsx`), `proyectos/` (proyectos + presentación), `cotizar/` (cotizador + FAQ), `privacidad/`, SEO (`sitemap.ts`, `robots.ts`) |
| `components/` | Componentes en español: `hero`, `servicios`, `proyectos`, `precios`, `cotizador`, `chat-asistente`, etc. |
| `lib/site-config.ts` | **Único lugar** para editar contacto, WhatsApp, correo, ciudades y redes |
| `lib/catalogo.ts` | **Único lugar** para editar precios públicos (COP) y paquetes |
| `public/` | Favicon SVG y recursos estáticos |

## Cómo editar lo más común

- **Precios:** edita `lib/catalogo.ts` (se actualiza la sección Precios y el Cotizador).
- **WhatsApp/correo/ciudades:** edita `lib/site-config.ts`.
- **Facebook:** la página oficial ya está conectada en `facebook` dentro de `lib/site-config.ts` y se muestra en el pie de página.
- **App Servicios Técnicos / Play Store:** edita `apps.serviciosTecnicos` en `lib/site-config.ts`, o define `NEXT_PUBLIC_PLAY_STORE_URL` cuando esté publicada.
- **DalmatianCount MYR / instalador:** ya apunta al Release v0.1.0; cambia `apps.dalmatianCount.urlInstalador` en `lib/site-config.ts` o `NEXT_PUBLIC_DALMATIAN_INSTALLER_URL` para otra versión.
- **Textos del chatbot:** edita las `reglas` en `components/chat-asistente.tsx`.

## Seguridad (OWASP)

- Cabeceras HTTP seguras en `next.config.ts` (CSP, HSTS, X-Frame-Options, etc.).
- Sin secretos en el frontend; `.env*.local` está en `.gitignore`.
- TypeScript estricto, sin `ignoreBuildErrors` (no se ocultan errores).
- Datos del cotizador validados y limitados; consentimiento Ley 1581 de 2012.
- No se guardan mensajes del chat ni datos en servidores propios.

## Privacidad

El cotizador envía el resumen por WhatsApp/correo del propio cliente y el asistente responde por reglas localmente. Detalle en `/privacidad`.

## Despliegue en Vercel (cuando se apruebe)

1. Subir este repo privado a GitHub (`1233-ASMG/urvicod-web`).
2. En [vercel.com](https://vercel.com) → *Add New Project* → importar el repo.
3. Framework: Next.js (autodetectado). Sin variables obligatorias en Fase 1.
4. Deploy. Quedará en un subdominio `*.vercel.app` gratuito; el dominio propio se conecta luego en *Settings → Domains*.

## Versionamiento

- Ramas: `main` (producción) y ramas por bloque/función.
- Commits en español con prefijos: `feat:`, `fix:`, `docs:`, `style:`, `chore:`.
- Versiones con tags: `v0.1.0` (setup), `v1.0.0` (primer despliegue).

## Pendientes de marca

El logo es una recreación SVG propia basada en el diseño aportado. Antes de registrar la marca o invertir en publicidad, realizar la búsqueda oficial de antecedentes en la SIC (SIPI), clases 9, 35 y 42: en internet existen nombres similares (UruCod/UruCode en Uruguay, Urvicom en Colombia).
