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
  // Página oficial de Facebook de URVICOD (creada en oct. 2026)
  facebook: 'https://www.facebook.com/profile.php?id=61586923180349' as string | null,
  ciudades: ['Villavicencio', 'Bogotá', 'Acacías'],
  moneda: 'COP',
  /**
   * Productos destacados de URVICOD.
   * Las URLs de descarga/tienda se pueden sobreescribir con variables NEXT_PUBLIC_*
   * sin tocar el código (ver helpers abajo y .env.example).
   */
  apps: {
    serviciosTecnicos: {
      nombre: 'Servicios Técnicos',
      tipo: 'App móvil y web',
      urlWeb: 'https://servicios-tecnicos-app.vercel.app/',
      urlPlayStore: 'https://play.google.com/store/apps/details?id=com.urvicod.serviciostecnicos',
    },
    /**
     * DalmatianCount MYR — contabilidad de escritorio (Electron).
     * urlInstalador: enlace fijo del repo público Instaladores. El workflow `instalador`
     * de Dalmata-ERP reemplaza ese .exe en cada publicación, así que siempre baja la
     * última versión sin cambiar la web. Override con NEXT_PUBLIC_DALMATIAN_INSTALLER_URL.
     */
    dalmatianCount: {
      nombre: 'DalmatianCount MYR',
      tipo: 'Software de escritorio',
      urlInstalador:
        'https://github.com/1233-ASMG/Instaladores/releases/download/dalmatiancount-latest/DalmatianCount.MYR.Setup.exe',
    },
    /**
     * SmartParking — parqueadero de escritorio (Electron).
     * urlInstalador: enlace fijo del repo público Instaladores que el workflow de
     * software-smartparking reemplaza en cada publicación (siempre la última versión).
     * Override con NEXT_PUBLIC_SMARTPARKING_INSTALLER_URL.
     */
    smartParking: {
      nombre: 'SmartParking',
      tipo: 'Software de escritorio',
      urlInstalador:
        'https://github.com/1233-ASMG/Instaladores/releases/download/smartparking-latest/MR_SMARTPARKING_Setup.exe',
    },
  },
} as const

/** URL de Play Store de la app de servicios técnicos (env gana sobre el placeholder). */
export function urlPlayStoreServiciosTecnicos(): string {
  return process.env.NEXT_PUBLIC_PLAY_STORE_URL ?? siteConfig.apps.serviciosTecnicos.urlPlayStore
}

/**
 * URL del instalador de DalmatianCount MYR.
 * env NEXT_PUBLIC_DALMATIAN_INSTALLER_URL tiene prioridad sobre site-config.
 */
export function urlInstaladorDalmatianCount(): string {
  const desdeEnv = process.env.NEXT_PUBLIC_DALMATIAN_INSTALLER_URL?.trim()
  if (desdeEnv) return desdeEnv
  return siteConfig.apps.dalmatianCount.urlInstalador
}

/**
 * URL del instalador de SmartParking.
 * env NEXT_PUBLIC_SMARTPARKING_INSTALLER_URL tiene prioridad sobre site-config.
 * Vacío = botón “próximamente” en /proyectos.
 */
export function urlInstaladorSmartParking(): string {
  const desdeEnv = process.env.NEXT_PUBLIC_SMARTPARKING_INSTALLER_URL?.trim()
  if (desdeEnv) return desdeEnv
  return siteConfig.apps.smartParking.urlInstalador
}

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
  // Portal interno (auth Supabase); visible de forma discreta para el equipo.
  { href: '/licencias', label: 'Licencias' },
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
