/**
 * Catálogo PÚBLICO de servicios y precios URVICOD (COP).
 * Única fuente de precios: la sección "Precios" y el cotizador leen de aquí.
 *
 * IMPORTANTE (seguridad comercial): aquí solo van precios visibles al cliente.
 * La tarifa por hora, márgenes y provisiones internas NUNCA se ponen en el
 * frontend: aunque se "oculten" en pantalla, viajarían en el JavaScript del
 * navegador y cualquier cliente podría verlos.
 *
 * Fuente: cotizador_servicios_digitales_villavicencio (oct. 2026).
 * Son precios de lanzamiento "desde", sujetos a confirmación de alcance.
 */

export interface Paquete {
  codigo: string
  nombre: string
  descripcion: string
  /** Precio base en COP (valor "desde"). */
  precioBase: number
  /** Texto de periodicidad: '' único, '/mes' mensual. */
  periodo: string
  incluye: string[]
  destacado?: boolean
}

export const paquetes: Paquete[] = [
  {
    codigo: 'WEB-ONE',
    nombre: 'Landing Page',
    descripcion: 'Una página de alto impacto para captar clientes.',
    precioBase: 650_000,
    periodo: '',
    incluye: ['Hasta 6 secciones', 'Diseño responsive', 'Botón de WhatsApp', 'Formulario simple', 'SEO técnico básico'],
  },
  {
    codigo: 'WEB-BIZ',
    nombre: 'Sitio Web Informativo',
    descripcion: 'La web completa de tu negocio, lista para Google.',
    precioBase: 950_000,
    periodo: '',
    destacado: true,
    incluye: ['Hasta 5 páginas', 'Página de contacto y mapa', 'SEO técnico básico', 'Capacitación breve', 'Diseño responsive'],
  },
  {
    codigo: 'WEB-PLUS',
    nombre: 'Sitio Web Ampliado',
    descripcion: 'Más páginas y estructura a tu medida.',
    precioBase: 1_350_000,
    periodo: '',
    incluye: ['Hasta 8 páginas', 'Estructura personalizada', 'Formularios y analítica básica', 'SEO técnico básico', 'Diseño responsive'],
  },
  {
    codigo: 'CAT-QR',
    nombre: 'Catálogo Digital con QR',
    descripcion: 'Tus productos en línea, pedidos por WhatsApp.',
    precioBase: 280_000,
    periodo: '',
    incluye: ['Hasta 20 productos', 'Categorías', 'Botón de pedido por WhatsApp', 'QR descargable', '1 ronda de ajustes'],
  },
  {
    codigo: 'MENU-QR',
    nombre: 'Menú Digital QR',
    descripcion: 'Ideal para restaurantes y cafés.',
    precioBase: 230_000,
    periodo: '',
    incluye: ['Hasta 30 productos', 'Categorías y precios', 'QR para mesas', 'Enlace móvil', 'Diseño con tu marca'],
  },
  {
    codigo: 'BOT-FAQ',
    nombre: 'Chatbot de Preguntas (FAQ)',
    descripcion: 'Responde solo, 24/7, en tu página web.',
    precioBase: 350_000,
    periodo: '',
    incluye: ['Hasta 15 preguntas frecuentes', 'Botones y rutas guiadas', 'Derivación a WhatsApp humano', 'Pruebas básicas', 'Sin costos de IA'],
  },
  {
    codigo: 'AUTO-BASIC',
    nombre: 'Automatización Sencilla',
    descripcion: 'Conecta 2 aplicaciones y ahorra tiempo.',
    precioBase: 400_000,
    periodo: '',
    incluye: ['1 flujo automatizado', 'Hasta 2 aplicaciones', 'Manejo básico de errores', 'Documentación', 'Pruebas'],
  },
  {
    codigo: 'AUTO-PLUS',
    nombre: 'Automatización Avanzada',
    descripcion: 'Flujos de 2–3 pasos con integraciones.',
    precioBase: 750_000,
    periodo: '',
    incluye: ['1 flujo de hasta 3 pasos', 'Integraciones con APIs', 'Registro de errores', 'Pruebas completas', 'Documentación'],
  },
  {
    codigo: 'MAINT-BASIC',
    nombre: 'Mantenimiento Básico',
    descripcion: 'Tu sitio actualizado y seguro, sin preocuparte.',
    precioBase: 100_000,
    periodo: '/mes',
    incluye: ['2 h mensuales', 'Actualizaciones menores', 'Revisión básica', '1 h de cambios de contenido', 'Soporte por WhatsApp'],
  },
  {
    codigo: 'MAINT-PLUS',
    nombre: 'Mantenimiento Ampliado',
    descripcion: 'Más cambios y reporte mensual.',
    precioBase: 220_000,
    periodo: '/mes',
    incluye: ['4 h mensuales', 'Hasta 3 h de cambios pequeños', 'Revisión de formularios', 'Reporte breve mensual', 'Prioridad de respuesta'],
  },
]

/** Servicios de IA/WhatsApp oficial: se ofrecen, pero con costos de terceros aparte. */
export const notaServiciosAvanzados =
  '¿Necesitas chatbot con IA o WhatsApp oficial? También los desarrollamos (desde $750.000 y $1.100.000). Los consumos de IA y tarifas de Meta/proveedor se pagan por separado, sin sobrecostos ocultos.'

/** Adicionales públicos del cotizador (valores referenciales "desde"). */
export interface Adicional {
  id: string
  nombre: string
  precio: number
}

export const adicionales: Adicional[] = [
  { id: 'pagina-extra', nombre: 'Página sencilla adicional', precio: 130_000 },
  { id: 'formulario', nombre: 'Formulario adicional con validaciones', precio: 130_000 },
  { id: 'seo', nombre: 'SEO técnico adicional', precio: 150_000 },
  { id: 'analitica', nombre: 'Analítica básica (medición de visitas)', precio: 140_000 },
  { id: 'catalogo-extra', nombre: '10 productos adicionales cargados', precio: 50_000 },
  { id: 'capacitacion', nombre: 'Capacitación remota (1 hora)', precio: 60_000 },
]

/** Niveles de complejidad del cotizador: ajustan el estimado de forma transparente. */
export const nivelesComplejidad = [
  { id: 'simple', nombre: 'Simple', factor: 1, descripcion: 'Alcance claro, diseño estándar' },
  { id: 'medio', nombre: 'Intermedio', factor: 1.15, descripcion: 'Parcialmente personalizado' },
  { id: 'alto', nombre: 'Avanzado', factor: 1.3, descripcion: 'Integraciones o diseño a medida' },
] as const

export type NivelComplejidadId = (typeof nivelesComplejidad)[number]['id']

/** Condiciones comerciales públicas (protegen a ambas partes). */
export const condiciones = [
  'Anticipo del 50% para iniciar y 50% contra entrega.',
  'Cotización válida por 15 días calendario.',
  '2 rondas de cambios consolidados incluidas.',
  'Garantía de 15 días en corrección de defectos.',
  'Dominio, hosting y costos de terceros no incluidos salvo acuerdo escrito.',
]
