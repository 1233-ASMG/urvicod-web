import { ChatAsistente } from '@/components/chat-asistente'
import { EncabezadoSitio } from '@/components/encabezado-sitio'
import { PieSitio } from '@/components/pie-sitio'
import { RegistroActividad } from '@/components/registro-actividad'

/**
 * Layout del sitio público: encabezado, pie y chat compartidos
 * (inicio, /proyectos, /cotizar, /privacidad, /qr).
 * RegistroActividad cuenta las visitas (ver /privacidad); el portal interno no se registra.
 */
export default function SitioLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-md focus:bg-sky-500 focus:px-4 focus:py-2 focus:text-white"
      >
        Saltar al contenido
      </a>
      <EncabezadoSitio />
      {children}
      <PieSitio />
      <ChatAsistente />
      <RegistroActividad />
    </>
  )
}
