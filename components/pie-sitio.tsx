import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, Facebook, Github, Mail, MapPin, MessageCircle } from 'lucide-react'
import { Logo, MarcaLogo } from '@/components/logo'
import { Reveal } from '@/components/reveal'
import { enlaceWhatsApp, navLinks, siteConfig } from '@/lib/site-config'

/** Pie de página: CTA final, navegación, contacto y redes (Facebook en espacio reservado). */
export function PieSitio() {
  return (
    <footer>
      {/* Llamado a la acción final */}
      <section aria-labelledby="titulo-cta" className="px-4 pb-20 md:px-6">
        <Reveal className="relative mx-auto flex max-w-6xl flex-col items-center gap-6 overflow-hidden rounded-3xl border border-sky-400/30 bg-gradient-to-br from-sky-400/20 via-[oklch(0.2_0.045_262)] to-[oklch(0.2_0.045_262)] px-6 py-16 text-center">
          <MarcaLogo className="h-14 w-auto" />
          <h2 id="titulo-cta" className="max-w-2xl text-3xl font-bold tracking-tight md:text-4xl">
            ¿Listo para digitalizar tu negocio?
          </h2>
          <p className="max-w-xl text-slate-300">Cuéntanos tu idea. La primera asesoría es gratuita y sin compromiso.</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href={enlaceWhatsApp('Hola URVICOD, quiero agendar una asesoría gratuita.')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-sky-500 px-6 py-3 font-semibold text-white transition-transform hover:scale-105"
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              Agendar asesoría gratis
            </a>
            <a
              href={`mailto:${siteConfig.correo}`}
              className="inline-flex max-w-full items-center justify-center gap-2 rounded-full border border-white/20 px-6 py-3 font-semibold break-all hover:bg-white/10"
            >
              <Mail className="size-4 shrink-0" aria-hidden="true" />
              {siteConfig.correo}
            </a>
          </div>
        </Reveal>
      </section>

      <div className="border-t border-white/10">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-4 md:px-6">
          <div className="flex flex-col gap-3 md:col-span-2">
            <Logo />
            <p className="max-w-sm text-sm leading-relaxed text-slate-300">{siteConfig.descripcion}</p>
            <p className="text-sm text-slate-400">
              Estudio de <strong className="text-slate-200">Aaron Motta</strong> ·{' '}
              <a href={siteConfig.portafolio} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 text-sky-300 hover:underline">
                Ver su portafolio <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </p>
            {/* QR discreto: lleva a la vista rápida /qr (presentación + servicios + cotizar) */}
            <Link href="/qr" className="group mt-2 flex w-fit items-center gap-3" aria-label="Abrir la versión rápida de URVICOD para celular">
              <span className="rounded-xl bg-white p-1.5 transition-transform group-hover:scale-105">
                <Image src="/qr-urvicod.png" alt="Código QR de URVICOD" width={160} height={160} className="size-16" />
              </span>
              <span className="text-sm">
                <span className="block font-medium text-slate-200">¿En el computador?</span>
                <span className="block text-slate-400">Escanea y cotiza desde tu celular</span>
              </span>
            </Link>
          </div>

          <nav aria-label="Enlaces del pie de página">
            <h3 className="mb-3 text-sm font-semibold">Navegación</h3>
            <ul className="flex flex-col gap-2">
              {navLinks.map((enlace) => (
                <li key={enlace.href}>
                  <a href={enlace.href} className="text-sm text-slate-300 hover:text-white">
                    {enlace.label}
                  </a>
                </li>
              ))}
              <li>
                <a href="/privacidad" className="text-sm text-slate-300 hover:text-white">
                  Política de datos
                </a>
              </li>
            </ul>
          </nav>

          <div>
            <h3 className="mb-3 text-sm font-semibold">Contacto</h3>
            <ul className="flex flex-col gap-3 text-sm text-slate-300">
              <li className="flex items-center gap-2">
                <MessageCircle className="size-4 shrink-0 text-sky-400" aria-hidden="true" />
                <a
                  href={enlaceWhatsApp('Hola URVICOD, quiero información.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  WhatsApp {siteConfig.telefonoVisible}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="size-4 shrink-0 text-sky-400" aria-hidden="true" />
                <a href={`mailto:${siteConfig.correo}`} className="break-all hover:text-white">
                  {siteConfig.correo}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-sky-400" aria-hidden="true" />
                {siteConfig.ciudades.join(' · ')}
              </li>
            </ul>

            <h3 className="mt-6 mb-3 text-sm font-semibold">Síguenos</h3>
            <div className="flex flex-wrap items-center gap-3">
              {siteConfig.facebook ? (
                <a href={siteConfig.facebook} target="_blank" rel="noopener noreferrer" aria-label="URVICOD en Facebook" className="rounded-full border border-white/15 p-2.5 hover:bg-white/10">
                  <Facebook className="size-4" aria-hidden="true" />
                </a>
              ) : (
                // Espacio reservado: cuando exista la página de Facebook se activa en lib/site-config.ts
                <span className="inline-flex items-center gap-2 rounded-full border border-dashed border-white/20 px-3 py-2 text-xs text-slate-400">
                  <Facebook className="size-4" aria-hidden="true" />
                  Facebook · Próximamente
                </span>
              )}
              <a href={siteConfig.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub de Aaron Motta" className="rounded-full border border-white/15 p-2.5 hover:bg-white/10">
                <Github className="size-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
        <p className="border-t border-white/10 py-6 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} URVICOD · Villavicencio, Colombia. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  )
}
