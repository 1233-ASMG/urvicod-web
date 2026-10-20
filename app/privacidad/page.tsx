import type { Metadata } from 'next'
import Link from 'next/link'
import { Logo } from '@/components/logo'
import { siteConfig } from '@/lib/site-config'

export const metadata: Metadata = {
  title: 'Política de tratamiento de datos',
  description: 'Cómo URVICOD trata los datos personales según la Ley 1581 de 2012 de Colombia.',
}

/** Política de datos simple y honesta (Fase 1: no hay base de datos ni seguimiento oculto). */
export default function PaginaPrivacidad() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 md:px-6">
      <Link href="/" className="inline-block" aria-label="Volver al inicio de URVICOD">
        <Logo />
      </Link>
      <h1 className="mt-10 text-3xl font-bold md:text-4xl">Política de tratamiento de datos personales</h1>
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
            Solo los que tú escribes en el cotizador (nombre o empresa y la descripción de tu idea) y únicamente si decides
            enviarlos. El envío ocurre por WhatsApp o por tu propio correo: esta página no tiene base de datos y no almacena tu
            información en servidores propios.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-semibold text-white">3. Para qué los usamos</h2>
          <p>Exclusivamente para preparar tu cotización y comunicarnos contigo sobre tu proyecto. No vendemos ni cedemos tus datos a terceros con fines de publicidad.</p>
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
          <p>Si en el futuro esta página incorpora formularios con servidor, analítica o chatbots con IA, esta política se actualizará antes de activar esas funciones.</p>
        </section>
      </div>

      <Link href="/" className="mt-10 inline-block font-semibold text-sky-300 underline-offset-4 hover:underline">
        ← Volver al inicio
      </Link>
    </main>
  )
}
