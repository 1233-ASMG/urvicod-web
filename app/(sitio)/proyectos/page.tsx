import type { Metadata } from 'next'
import { Presentacion } from '@/components/presentacion'
import { Proyectos } from '@/components/proyectos'

export const metadata: Metadata = {
  title: 'Proyectos y presentación',
  description:
    'Proyectos reales de URVICOD (Servicios Técnicos, DalmatianCount MYR, SmartParking y MR SmartService) y presentación profesional de Aaron Motta, desarrollador de software en Villavicencio.',
}

/**
 * Página independiente /proyectos:
 * proyectos completos + presentación profesional de Aaron.
 * Se separó del inicio para acortar el scroll de la página principal.
 */
export default function PaginaProyectos() {
  return (
    <main id="contenido" className="pt-16">
      {/* Encabezado de página (H1 único por ruta: SEO y accesibilidad) */}
      <section className="mx-auto -mb-10 max-w-6xl px-4 pt-14 pb-2 text-center md:px-6">
        <h1 className="text-4xl font-bold tracking-tight text-balance md:text-5xl">Proyectos y presentación</h1>
        <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-slate-300">
          Incluye la app de servicios técnicos, DalmatianCount MYR, SmartParking, otros proyectos ya construidos y la persona con la que vas a hablar.
        </p>
      </section>
      <Proyectos />
      <Presentacion />
    </main>
  )
}
