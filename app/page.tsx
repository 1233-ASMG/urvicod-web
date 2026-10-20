import { ChatAsistente } from '@/components/chat-asistente'
import { Cotizador } from '@/components/cotizador'
import { EncabezadoSitio } from '@/components/encabezado-sitio'
import { Faq } from '@/components/faq'
import { Hero } from '@/components/hero'
import { PieSitio } from '@/components/pie-sitio'
import { Precios } from '@/components/precios'
import { Proceso } from '@/components/proceso-cobertura'
import { Presentacion } from '@/components/presentacion'
import { Proyectos } from '@/components/proyectos'
import { Servicios } from '@/components/servicios'
import { siteConfig } from '@/lib/site-config'

/** Datos estructurados para Google (SEO local): negocio, ciudades y contacto. */
const datosEstructurados = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: siteConfig.nombre,
  description: siteConfig.descripcion,
  email: siteConfig.correo,
  telephone: siteConfig.telefonoVisible,
  areaServed: siteConfig.ciudades.map((ciudad) => ({ '@type': 'City', name: ciudad })),
  address: { '@type': 'PostalAddress', addressLocality: 'Villavicencio', addressCountry: 'CO' },
  priceRange: '$$',
  sameAs: [siteConfig.portafolio, siteConfig.github],
}

/**
 * Página principal URVICOD (una sola página, responsive):
 * Hero -> Servicios -> Proyectos -> Presentación -> Proceso/Cobertura -> Precios -> Cotizador -> FAQ -> Footer + Chat.
 */
export default function PaginaPrincipal() {
  return (
    <>
      {/* Mejora de accesibilidad: saltar directo al contenido */}
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-md focus:bg-sky-500 focus:px-4 focus:py-2 focus:text-white"
      >
        Saltar al contenido
      </a>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datosEstructurados) }} />
      <EncabezadoSitio />
      <main id="contenido">
        <Hero />
        <Servicios />
        <Proyectos />
        <Presentacion />
        <Proceso />
        <Precios />
        <Cotizador />
        <Faq />
      </main>
      <PieSitio />
      <ChatAsistente />
    </>
  )
}
