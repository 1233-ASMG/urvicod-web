/**
 * Layout del portal interno (sin menú de marketing ni chat).
 * Las rutas aquí no deben indexarse; cada página fija robots: noindex.
 */
export default function PortalLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <div className="min-h-screen bg-fondo text-texto">{children}</div>
}
