import { Check, Info } from 'lucide-react'
import { Reveal } from '@/components/reveal'
import { SeccionEncabezado } from '@/components/seccion-encabezado'
import { condiciones, notaServiciosAvanzados, paquetes } from '@/lib/catalogo'
import { formatoCOP } from '@/lib/site-config'

/**
 * Sección de precios públicos en COP.
 * Lee del catálogo central (lib/catalogo.ts): editar un precio ahí lo actualiza aquí y en el cotizador.
 */
export function Precios() {
  return (
    <section id="precios" className="scroll-mt-20 border-y border-white/10 bg-white/[0.02] py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <SeccionEncabezado
          etiqueta="Precios"
          titulo="Precios claros en pesos colombianos"
          descripcion="Valores de lanzamiento 'desde'. El precio final se confirma en una cotización formal gratuita según el alcance."
        />

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {paquetes.map((paquete, i) => (
            <Reveal key={paquete.codigo} delay={(i % 3) * 80}>
              <article
                className={`flex h-full flex-col gap-4 rounded-2xl border p-6 ${
                  paquete.destacado
                    ? 'border-sky-400/60 bg-sky-400/[0.07]'
                    : 'border-white/10 bg-[oklch(0.2_0.045_262)]'
                }`}
              >
                {paquete.destacado && (
                  <span className="w-fit rounded-full bg-sky-500 px-3 py-1 text-xs font-semibold text-white">El más pedido</span>
                )}
                <div>
                  <h3 className="text-lg font-semibold">{paquete.nombre}</h3>
                  <p className="mt-1 text-sm text-slate-300">{paquete.descripcion}</p>
                </div>
                <p className="text-sm text-slate-400">
                  desde{' '}
                  <span className="block font-[family-name:var(--font-heading)] text-3xl font-bold text-white">
                    {formatoCOP.format(paquete.precioBase)}
                    {paquete.periodo && <span className="text-base font-medium text-slate-300"> {paquete.periodo}</span>}
                  </span>
                </p>
                <ul className="flex flex-col gap-2">
                  {paquete.incluye.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm">
                      <Check className="mt-0.5 size-4 shrink-0 text-sky-400" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
                <a
                  href="/cotizar"
                  className="mt-auto inline-flex justify-center rounded-full border border-sky-400/50 px-5 py-2.5 text-sm font-semibold text-sky-200 transition-colors hover:bg-sky-500 hover:text-white"
                >
                  Cotizar este servicio
                </a>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-8">
          <p className="flex items-start gap-2 rounded-xl border border-white/10 bg-[oklch(0.2_0.045_262)] px-5 py-4 text-sm text-slate-300">
            <Info className="mt-0.5 size-4 shrink-0 text-sky-400" aria-hidden="true" />
            {notaServiciosAvanzados}
          </p>
        </Reveal>

        {/* Condiciones comerciales transparentes */}
        <ul className="mx-auto mt-8 flex max-w-3xl flex-col gap-2">
          {condiciones.map((condicion) => (
            <li key={condicion} className="flex items-start gap-2 text-sm text-slate-300">
              <Check className="mt-0.5 size-4 shrink-0 text-emerald-400" aria-hidden="true" />
              {condicion}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
