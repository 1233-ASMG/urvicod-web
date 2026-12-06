# Tareas y recomendaciones URVICOD

Documento vivo de pendientes. Última actualización: diciembre de 2026.
La web está en producción: https://urvicod-web.vercel.app

## Prioridad alta (gratis, traen clientes)

- [ ] Crear el Perfil de Empresa en Google (Google Business Profile): URVICOD,
      categoría de desarrollo de software, Villavicencio, WhatsApp y la web.
- [ ] Hacerse una cotización de prueba al propio WhatsApp y revisar el mensaje.
- [ ] Pedir testimonios cortos a clientes anteriores (con permiso escrito).

## Prioridad media (marca)

- [x] Crear la página de Facebook y conectarla en la web (oct. 2026).
- [ ] Buscar antecedentes de la marca URVICOD en la SIPI de la SIC
      (clases 9, 35 y 42). Existen nombres similares: Urvicom (Bogotá) y
      UruCod/UruCode (Uruguay). Hacerlo antes de invertir en publicidad.
- [ ] Revisar disponibilidad del dominio urvicod.com / urvicod.co y comprarlo
      a nombre propio cuando sea posible (aprox. $60.000-$200.000/año).

## Portal de licencias

- [x] Ruta `/licencias` + API de firma + migración SQL (diciembre 2026, PR #2).
- [ ] Aaron: pegar env en Vercel y correr las migraciones de `supabase/portal-licencias/` (repo privado Dalmata-ERP).
- [ ] Aaron: crear usuarios vendedor en Supabase Auth, agregarlos a `public.vendedores` y desactivar el registro público.
- [ ] Aaron: correr `20261209_visitas_descargas.sql`, agregarse a `public.administradores` y abrir `/licencias` en el PC y el celular para que no se cuenten como visitas (guía en el repo privado Dalmata-ERP, `supabase/portal-licencias/`).

## Prioridad baja (mejoras futuras)

- [ ] Subir capturas reales de MR SmartService y MR SmartParking a /proyectos.
- [ ] Fase 2 solo con ingresos: chatbot con IA, analítica de visitas y
      cotizador interno privado con la calculadora de rentabilidad
      (nunca exponer tarifa/hora ni márgenes en el frontend).

## Guía rápida: cuentas y accesos de un cliente

Regla de oro: todo a nombre del cliente; el desarrollador entra como
invitado con permisos. Nunca pedir contraseñas, códigos OTP ni fotos de
tarjetas.

1. Repositorio en GitHub del cliente (u organización) e invitación como
   collaborator. Protección por dinero, no por código: 50% de anticipo y
   saldo antes de publicar en producción.
2. Cuentas con el correo del negocio del cliente: GitHub, Vercel/hosting,
   dominio, base de datos/nube y pasarela de pagos.
3. Secretos solo como variables de entorno en la plataforma (ej. Vercel),
   nunca en el código ni por WhatsApp. Si hay que compartir un secreto una
   vez, usar un gestor como Bitwarden.
4. Pasarela de pagos en Colombia (Wompi, ePayco, Mercado Pago, PayU): la
   crea el cliente con RUT, Cámara de Comercio, cédula del representante y
   su cuenta bancaria (validación KYC). El dinero llega a su banco. La web
   nunca toca números de tarjeta (pago en la ventana segura del proveedor).
5. Pruebas sin dinero real: entornos local / staging / producción, llaves
   sandbox y tarjetas de prueba del proveedor (aprobada/rechazada), cuentas
   de prueba y base de datos separada. Jamás probar con datos reales.
6. Al entregar: hoja de accesos (qué cuentas existen, dueño y dónde están
   las claves) y retiro del acceso del desarrollador si el cliente lo pide.
