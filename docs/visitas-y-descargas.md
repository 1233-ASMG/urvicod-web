# Visitas, bloqueo de IPs y descargas

Cuadros del portal `/licencias` que solo ven los **administradores** (tabla `public.administradores`,
distinta de `vendedores`).

## Qué se registra

| Dato | De dónde sale | ¿Se puede? |
|---|---|---|
| Hora de entrada y duración | El navegador avisa al entrar y cada 20 s mientras la pestaña está visible | Sí |
| Páginas visitadas | Cada cambio de página | Sí |
| IP pública (la de internet) | Cabecera `x-real-ip` que pone Vercel (no se puede falsificar) | Sí |
| País, región, ciudad, coordenadas aproximadas | Vercel la deduce de la IP | Sí, aproximada (a nivel de ciudad) |
| Celular / tableta / computador, sistema, navegador | User-agent | Sí |
| Pantalla e idioma | Navegador | Sí |
| De dónde llegó (Google, Facebook, WhatsApp…) | `document.referrer` | Sí, cuando el sitio de origen lo envía |
| IP local del dispositivo (192.168.x.x) | — | **No.** Los navegadores la ocultan desde 2019 (WebRTC usa nombres mDNS) |
| Ubicación exacta (GPS) | — | **No** sin pedir permiso al visitante; no se pide |

No se registra:
- **Robots**: casi nunca ejecutan JavaScript, y además se filtran por user-agent (Googlebot, WhatsApp, curl, headless…).
- **Tus dispositivos**: al entrar al portal como administrador, ese navegador queda marcado (`localStorage`)
  y deja de contarse. Hazlo una vez en el PC y una vez en el celular. Se puede deshacer desde el panel.
  No se usa una lista de IPs porque la IP de la casa cambia y la del celular cambia todo el tiempo.

Las visitas se **borran solas a los 30 días**. Las descargas se guardan sin IP (solo un HMAC para no contar el
mismo clic dos veces en 10 minutos) y se conservan para el contador histórico.

## Bloqueo de IPs

- Botón **Bloquear** en cada visita, o bloqueo a mano por IP.
- La IP bloqueada ve "Acceso restringido" (HTTP 403) en toda la web, con el correo y WhatsApp para reclamar.
- **Excepción**: `/api/activacion/*` nunca se bloquea, para no dañar la activación de licencias de un cliente.
- Tarda hasta ~30 s en aplicarse (la lista se guarda en memoria para no consultar Supabase en cada petición).
- El panel marca tu IP actual y no deja bloquearla.
- Limitaciones: una IP compartida (empresa, universidad, datos móviles) bloquea a todos los que salen por ella;
  con una VPN o cambiando de red el bloqueo se salta. Sirve contra robots y abusos, no para vetar a una persona.

## Descargas

Los botones de `/proyectos` apuntan a `/descargar/dalmatiancount` y `/descargar/smartparking`, que cuentan
la descarga y redirigen al `.exe` en GitHub Releases. El panel muestra:
- **Desde la web**: total, últimos 7 y 30 días, primera y última, y las 50 más recientes con fecha y ciudad.
- **Total en GitHub**: contador oficial de cada `.exe` (incluye descargas anteriores a este registro y por enlace
  directo; GitHub no da fechas). Se consulta como mucho una vez por hora.

## Archivos

| Qué | Dónde |
|---|---|
| Esquema SQL | Repo privado Dalmata-ERP → `supabase/portal-licencias/20261209_visitas_descargas.sql` |
| Envío desde el navegador | `components/registro-actividad.tsx` (en `app/(sitio)/layout.tsx`) |
| Recepción | `app/api/actividad/route.ts` |
| Bloqueo | `proxy.ts` + `lib/bloqueo-ip.ts` |
| Contador de descargas | `app/descargar/[producto]/route.ts`, `app/api/panel/descargas-github/route.ts` |
| Cuadros del portal | `components/panel-visitas.tsx`, `components/panel-descargas.tsx` |
| Datos del visitante | `lib/visitante.ts`, `lib/registro-servidor.ts` |

## Activarlo

1. Supabase → SQL Editor → ejecutar `20261209_visitas_descargas.sql`.
2. Hacerte administrador:
   `insert into public.administradores (user_id) select id from auth.users where email = '<tu correo>';`
3. Vercel debe tener `LICENCIAS_API_SECRETO` (la misma de la activación en línea) y su hash en `config_privada`.
   Si ya funciona la activación en línea, no hay que hacer nada más.
