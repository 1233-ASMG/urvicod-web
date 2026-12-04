import { Hero } from '@/components/hero'
import { Precios } from '@/components/precios'
import { Proceso } from '@/components/proceso-cobertura'
import { ResumenProyectos } from '@/components/resumen-proyectos'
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
  // Perfiles oficiales: ayudan a Google a asociar la marca URVICOD
  sameAs: [siteConfig.portafolio, siteConfig.github, siteConfig.facebook].filter(Boolean),
}

/**
 * Página principal URVICOD (estructura híbrida y corta):
 * Hero -> Servicios -> Resumen de proyectos -> Proceso/Cobertura -> Precios.
 * Proyectos completos + Presentación viven en /proyectos y
 * Cotizador + Preguntas en /cotizar (ver app/proyectos y app/cotizar).
 * Encabezado, pie y chat vienen del layout raíz.
 */
export default function PaginaPrincipal() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datosEstructurados).replace(/</g, '\\u003c') }} />
      <main id="contenido">
        <Hero />
        <Servicios />
        <ResumenProyectos />
        <Proceso />
        <Precios />
      </main>
    </>
  )
}
