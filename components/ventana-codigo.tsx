/** Ventana de código decorativa del Hero: refuerza la identidad "desarrollo". Es solo visual (aria-hidden). */
const lineas: { texto: string; clase: string }[] = [
  { texto: '// Tu negocio, en código', clase: 'text-slate-500' },
  { texto: 'const urvicod = crearSolucion({', clase: 'text-sky-300' },
  { texto: "  tipo: 'página web',", clase: 'text-slate-200' },
  { texto: "  ciudades: ['Villavicencio', 'Bogotá', 'Acacías'],", clase: 'text-slate-200' },
  { texto: '  chatbot: true,', clase: 'text-slate-200' },
  { texto: '  soporte: true,', clase: 'text-slate-200' },
  { texto: '})', clase: 'text-sky-300' },
  { texto: '', clase: '' },
  { texto: 'urvicod.despegar() // 🚀 listo para vender 24/7', clase: 'text-emerald-300' },
]

export function VentanaCodigo() {
  return (
    <div aria-hidden="true" className="overflow-hidden rounded-2xl border border-white/10 bg-[oklch(0.13_0.03_262)] shadow-2xl">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <span className="size-3 rounded-full bg-red-400/80" />
        <span className="size-3 rounded-full bg-yellow-400/80" />
        <span className="size-3 rounded-full bg-emerald-400/80" />
        <span className="ml-2 text-xs text-slate-400">urvicod.ts</span>
      </div>
      <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-relaxed">
        {lineas.map((linea, i) => (
          <div key={i} className="flex gap-4">
            <span className="w-5 shrink-0 text-right text-slate-600 select-none">{i + 1}</span>
            <code className={linea.clase}>{linea.texto || ' '}</code>
          </div>
        ))}
      </pre>
    </div>
  )
}
