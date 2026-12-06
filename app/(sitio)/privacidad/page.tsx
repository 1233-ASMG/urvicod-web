import type { Metadata } from 'next'
import Link from 'next/link'
import { siteConfig } from '@/lib/site-config'

export const metadata: Metadata = {
  title: 'Política de tratamiento de datos',
  description: 'Cómo URVICOD trata los datos personales según la Ley 1581 de 2012 de Colombia.',
}

/** Política de datos simple y honesta. Describe el registro de visitas y descargas (RegistroActividad). */
export default function PaginaPrivacidad() {
  return (
    <main id="contenido" className="mx-auto max-w-3xl px-4 pt-28 pb-16 md:px-6">
      <h1 className="text-3xl font-bold md:text-4xl">Política de tratamiento de datos personales</h1>
      <p className="mt-2 text-sm text-slate-400">En el marco de la Ley 1581 de 2012 y el Decreto 1377 de 2013 (Colombia).</p>

      <div className="mt-8 flex flex-col gap-6 leading-relaxed text-slate-300">
        <section>
          <h2 className="mb-2 text-lg font-semibold text-white">1. Responsable</h2>
          <p>
            URVICOD, estudio de Aaron Motta. Contacto: {siteConfig.correo} · WhatsApp {siteConfig.telefonoVisible} ·
            Villavicencio, Colombia.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-semibold text-white">2. Qué datos recogemos</h2>
          <p>
            <strong className="text-white">Lo que tú escribes:</strong> los datos del cotizador (nombre o empresa y la descripción de
            tu idea), solo si decides enviarlos. El envío ocurre por WhatsApp o por tu propio correo; no se guardan en nuestros
            servidores.
          </p>
          <p className="mt-3">
            <strong className="text-white">Registro de visitas:</strong> cuando abres esta página guardamos tu dirección IP pública,
            la ubicación aproximada que se deduce de ella (país, región y ciudad; no tu ubicación exacta ni GPS), el tipo de
            dispositivo, sistema operativo y navegador, el tamaño de pantalla, el idioma, las páginas que visitas, desde qué sitio
            llegaste, la hora de entrada y cuánto tiempo permaneces. No usamos cookies de seguimiento, no te identificamos por
            nombre y no accedemos a datos de tu dispositivo ni de tu red local.
          </p>
          <p className="mt-3">
            <strong className="text-white">Descargas:</strong> al descargar un instalador contamos la descarga con su fecha y ciudad
            aproximada, sin guardar tu IP.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-semibold text-white">3. Para qué los usamos</h2>
          <p>
            Los datos del cotizador, exclusivamente para preparar tu cotización y comunicarnos contigo sobre tu proyecto. El
            registro de visitas, para la seguridad del sitio (detectar y bloquear accesos abusivos) y para saber cuántas personas
            nos visitan. No vendemos ni cedemos tus datos a terceros con fines de publicidad.
          </p>
          <p className="mt-3">
            <strong className="text-white">Cuánto tiempo:</strong> el registro de visitas se borra automáticamente a los 30 días.
            Solo el responsable tiene acceso a él. Se almacena en Supabase y la página se sirve desde Vercel, proveedores que
            actúan como encargados del tratamiento.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-semibold text-white">4. Asistente automático</h2>
          <p>El asistente de esta web funciona por reglas en tu navegador, sin inteligencia artificial: no guarda ni transmite tus mensajes.</p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-semibold text-white">5. Tus derechos</h2>
          <p>
            Puedes conocer, actualizar, rectificar o pedir la eliminación de tus datos escribiendo a {siteConfig.correo}.
            Responderemos en los términos de la ley.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-semibold text-white">6. Cambios</h2>
          <p>Si en el futuro esta página incorpora nuevos formularios con servidor, otra analítica o chatbots con IA, esta política se actualizará antes de activar esas funciones.</p>
        </section>
      </div>

      <Link href="/" className="mt-10 inline-block font-semibold text-sky-300 underline-offset-4 hover:underline">
        ← Volver al inicio
      </Link>
    </main>
  )
}
