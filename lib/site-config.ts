/**
 * Configuración central del sitio URVICOD.
 * ÚNICO lugar donde se editan datos de contacto, enlaces y textos base.
 * Regla de seguridad: aquí jamás van claves secretas (esto es público).
 */
export const siteConfig = {
  nombre: 'URVICOD',
  eslogan: 'Desarrollo de software a la medida',
  descripcion:
    'URVICOD crea páginas web, software a la medida y chatbots para micro y pequeñas empresas en Villavicencio, Bogotá y Acacías.',
  // Teléfono en formato internacional sin "+" ni espacios (requerido por wa.me)
  whatsapp: '573133858696',
  telefonoVisible: '+57 313 385 8696',
  correo: 'aaronmotta5@gmail.com',
  portafolio: 'https://portafolio-murex-six-43.vercel.app/#presentacion',
  github: 'https://github.com/1233-ASMG',
  // Facebook aún no existe: queda el espacio reservado. Cuando lo crees,
  // reemplaza `null` por la URL, ej. 'https://facebook.com/urvicod'
  facebook: null as string | null,
  ciudades: ['Villavicencio', 'Bogotá', 'Acacías'],
  moneda: 'COP',
} as const

/**
 * Enlaces del menú principal.
 * Estructura híbrida: Servicios/Proceso/Precios viven en el inicio (anclas),
 * Proyectos+Presentación y Cotizar+Preguntas son páginas independientes.
 */
export const navLinks = [
  { href: '/#servicios', label: 'Servicios' },
  { href: '/#proceso', label: 'Proceso' },
  { href: '/#precios', label: 'Precios' },
  { href: '/proyectos', label: 'Proyectos' },
  { href: '/cotizar', label: 'Cotizar' },
  { href: '/cotizar#faq', label: 'Preguntas' },
] as const

/** Construye un enlace de WhatsApp con mensaje prellenado (seguro, codificado). */
export function enlaceWhatsApp(mensaje: string): string {
  return `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(mensaje)}`
}

/** Formatea un valor en pesos colombianos: $650.000 */
export const formatoCOP = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
})
