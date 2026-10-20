/** Encabezado reutilizable de sección: etiqueta pequeña, título y descripción centrados. */
export function SeccionEncabezado({ etiqueta, titulo, descripcion }: { etiqueta: string; titulo: string; descripcion?: string }) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
      <span className="text-xs font-semibold tracking-widest text-sky-400 uppercase">{etiqueta}</span>
      <h2 className="text-3xl font-bold tracking-tight md:text-4xl">{titulo}</h2>
      {descripcion && <p className="leading-relaxed text-slate-300">{descripcion}</p>}
    </div>
  )
}
