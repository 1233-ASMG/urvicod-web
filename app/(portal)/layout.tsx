/**
 * Layout del portal interno (sin menú de marketing ni chat).
 * Las rutas aquí no deben indexarse; cada página fija robots: noindex.
 */
export default function PortalLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // overflow-x-clip: si algún elemento se pasa del ancho del celular, no ensancha toda la página.
  return <div className="min-h-screen overflow-x-clip bg-fondo text-texto">{children}</div>
}
