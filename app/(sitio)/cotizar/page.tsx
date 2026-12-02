import type { Metadata } from 'next'
import { Cotizador } from '@/components/cotizador'
import { Faq } from '@/components/faq'

export const metadata: Metadata = {
  title: 'Cotizar tu proyecto',
  description:
    'Cotiza tu página web, software a la medida o chatbot en pesos colombianos. Estimado inmediato y envío por WhatsApp, sin registro y sin compromiso.',
}

/**
 * Página independiente /cotizar:
 * cotizador completo + preguntas frecuentes (objeciones de compra).
 * Ideal para compartir el enlace directo por WhatsApp o redes.
 */
export default function PaginaCotizar() {
  return (
    <main id="contenido" className="pt-16">
      {/* Encabezado de página (H1 único por ruta: SEO y accesibilidad) */}
      <section className="mx-auto -mb-10 max-w-6xl px-4 pt-14 pb-2 text-center md:px-6">
        <h1 className="text-4xl font-bold tracking-tight text-balance md:text-5xl">Cotiza tu proyecto</h1>
        <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-slate-300">
          Calcula un estimado en pesos y envíalo por WhatsApp o correo. Sin registro y sin compromiso.
        </p>
      </section>
      <Cotizador />
      <Faq />
    </main>
  )
}
