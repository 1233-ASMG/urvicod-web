'use client'

import { useMemo, useState } from 'react'
import { Check, Mail, Send, ShieldCheck } from 'lucide-react'
import { Reveal } from '@/components/reveal'
import { SeccionEncabezado } from '@/components/seccion-encabezado'
import { adicionales, nivelesComplejidad, paquetes, type NivelComplejidadId } from '@/lib/catalogo'
import { enlaceWhatsApp, formatoCOP, siteConfig } from '@/lib/site-config'

/**
 * Cotizador público simplificado (Fase 1, sin backend y sin costo):
 * 1) El cliente elige paquete, complejidad y adicionales.
 * 2) Se calcula un rango estimado SOLO con precios públicos del catálogo.
 * 3) Al enviar, se abre WhatsApp (o correo) con el resumen ya redactado.
 *
 * Los datos se validan y se limitan en longitud (nunca se envían a un
 * servidor propio). Los márgenes internos del negocio NO viven aquí.
 */
export function Cotizador() {
  const [paqueteCodigo, setPaqueteCodigo] = useState('WEB-BIZ')
  const [nivelId, setNivelId] = useState<NivelComplejidadId>('simple')
  const [extrasSeleccionados, setExtrasSeleccionados] = useState<string[]>([])
  const [nombre, setNombre] = useState('')
  const [detalles, setDetalles] = useState('')
  const [aceptaDatos, setAceptaDatos] = useState(false)
  const [error, setError] = useState('')

  const paquete = paquetes.find((p) => p.codigo === paqueteCodigo) ?? paquetes[0]
  const nivel = nivelesComplejidad.find((n) => n.id === nivelId) ?? nivelesComplejidad[0]
  const esMensual = paquete.periodo === '/mes'

  // Estimado: base x complejidad + adicionales. Rango +25% por incertidumbre de alcance.
  const estimado = useMemo(() => {
    const extrasTotal = adicionales
      .filter((extra) => extrasSeleccionados.includes(extra.id))
      .reduce((suma, extra) => suma + extra.precio, 0)
    const base = Math.round((paquete.precioBase * nivel.factor + extrasTotal) / 1000) * 1000
    return { minimo: base, maximo: Math.round((base * 1.25) / 1000) * 1000, extrasTotal }
  }, [paquete, nivel, extrasSeleccionados])

  const alternarExtra = (id: string) =>
    setExtrasSeleccionados((previo) => (previo.includes(id) ? previo.filter((x) => x !== id) : [...previo, id]))

  const mensaje = [
    `Hola URVICOD, soy ${nombre.trim() || '(mi nombre)'} y quiero una cotización.`,
    `Servicio: ${paquete.nombre} (${paquete.codigo})`,
    `Complejidad: ${nivel.nombre}`,
    extrasSeleccionados.length
      ? `Adicionales: ${adicionales.filter((e) => extrasSeleccionados.includes(e.id)).map((e) => e.nombre).join(', ')}`
      : null,
    `Estimado web: ${formatoCOP.format(estimado.minimo)} – ${formatoCOP.format(estimado.maximo)}${esMensual ? ' /mes' : ''}`,
    detalles.trim() ? `Mi idea: ${detalles.trim()}` : null,
  ]
    .filter(Boolean)
    .join('\n')

  const enviarPorWhatsApp = (evento: React.FormEvent) => {
    evento.preventDefault()
    if (!nombre.trim()) return setError('Escribe tu nombre o el de tu empresa para poder atenderte.')
    if (!aceptaDatos) return setError('Acepta el tratamiento de datos para continuar (solo usaremos tus datos para cotizar).')
    setError('')
    window.open(enlaceWhatsApp(mensaje), '_blank', 'noopener,noreferrer')
  }

  const claseOpcion = (activa: boolean) =>
    `cursor-pointer rounded-xl border p-3 text-left text-sm transition-colors ${
      activa ? 'border-sky-400 bg-sky-400/10' : 'border-white/10 hover:border-sky-400/40'
    }`

  return (
    <section id="cotizar" className="scroll-mt-20 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        <SeccionEncabezado
          etiqueta="Cotizador"
          titulo="Calcula tu inversión en 1 minuto"
          descripcion="Sin registro y sin compromiso. Al final envías el resumen por WhatsApp y te confirmamos el precio exacto sin costo."
        />

        <Reveal className="mt-14">
          <div className="grid gap-6 lg:grid-cols-5">
            <form onSubmit={enviarPorWhatsApp} className="flex flex-col gap-7 rounded-2xl border border-white/10 bg-[oklch(0.2_0.045_262)] p-6 md:p-8 lg:col-span-3">
              {/* Paso 1: paquete */}
              <fieldset>
                <legend className="mb-3 font-semibold">1. ¿Qué necesitas?</legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {paquetes.map((opcion) => (
                    <label key={opcion.codigo} className={claseOpcion(paqueteCodigo === opcion.codigo)}>
                      <input
                        type="radio"
                        name="paquete"
                        className="sr-only"
                        checked={paqueteCodigo === opcion.codigo}
                        onChange={() => setPaqueteCodigo(opcion.codigo)}
                      />
                      <span className="block font-medium">{opcion.nombre}</span>
                      <span className="mt-0.5 block text-xs text-slate-400">
                        desde {formatoCOP.format(opcion.precioBase)}
                        {opcion.periodo}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {/* Paso 2: complejidad */}
              <fieldset>
                <legend className="mb-3 font-semibold">2. Nivel de complejidad</legend>
                <div className="grid gap-2 sm:grid-cols-3">
                  {nivelesComplejidad.map((opcion) => (
                    <label key={opcion.id} className={claseOpcion(nivelId === opcion.id)}>
                      <input
                        type="radio"
                        name="complejidad"
                        className="sr-only"
                        checked={nivelId === opcion.id}
                        onChange={() => setNivelId(opcion.id)}
                      />
                      <span className="block font-medium">{opcion.nombre}</span>
                      <span className="mt-0.5 block text-xs text-slate-400">{opcion.descripcion}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {/* Paso 3: adicionales */}
              <fieldset>
                <legend className="mb-3 font-semibold">3. Adicionales (opcional)</legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {adicionales.map((extra) => {
                    const activo = extrasSeleccionados.includes(extra.id)
                    return (
                      <label key={extra.id} className={`flex items-center gap-3 ${claseOpcion(activo)}`}>
                        <input type="checkbox" className="sr-only" checked={activo} onChange={() => alternarExtra(extra.id)} />
                        <span
                          aria-hidden="true"
                          className={`flex size-5 shrink-0 items-center justify-center rounded border ${activo ? 'border-sky-400 bg-sky-500 text-white' : 'border-white/25'}`}
                        >
                          {activo && <Check className="size-3.5" />}
                        </span>
                        <span>
                          {extra.nombre}
                          <span className="block text-xs text-slate-400">+ {formatoCOP.format(extra.precio)}</span>
                        </span>
                      </label>
                    )
                  })}
                </div>
              </fieldset>

              {/* Paso 4: datos de contacto */}
              <div className="grid gap-4">
                <div className="flex flex-col gap-2">
                  <label htmlFor="cot-nombre" className="text-sm font-medium">
                    Tu nombre o empresa *
                  </label>
                  <input
                    id="cot-nombre"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    maxLength={80}
                    required
                    autoComplete="name"
                    placeholder="Ej. Panadería La Esquina"
                    className="rounded-lg border border-white/15 bg-transparent px-3 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="cot-detalles" className="text-sm font-medium">
                    Cuéntanos tu idea
                  </label>
                  <textarea
                    id="cot-detalles"
                    value={detalles}
                    onChange={(e) => setDetalles(e.target.value)}
                    maxLength={600}
                    rows={3}
                    placeholder="¿Qué quieres lograr? ¿Tienes alguna página de referencia?"
                    className="resize-none rounded-lg border border-white/15 bg-transparent px-3 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                  />
                  <span className="text-right text-xs text-slate-500">{detalles.length}/600</span>
                </div>

                {/* Consentimiento Ley 1581 de 2012 (protección de datos, Colombia) */}
                <label className="flex cursor-pointer items-start gap-3 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={aceptaDatos}
                    onChange={(e) => setAceptaDatos(e.target.checked)}
                    className="mt-0.5 size-4 accent-sky-500"
                  />
                  <span>
                    Acepto que URVICOD use estos datos solo para preparar mi cotización, según la{' '}
                    <a href="/privacidad" className="text-sky-300 underline underline-offset-2">
                      política de tratamiento de datos
                    </a>
                    . *
                  </span>
                </label>

                {error && (
                  <p role="alert" className="rounded-lg border border-red-400/40 bg-red-400/10 px-3 py-2 text-sm text-red-200">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-sky-500 px-6 py-3 font-semibold text-white transition-transform hover:scale-[1.02] lg:hidden"
                >
                  <Send className="size-4" aria-hidden="true" />
                  Enviar por WhatsApp
                </button>
              </div>
            </form>

            {/* Resumen del estimado (fijo en escritorio) */}
            <aside className="lg:col-span-2" aria-live="polite">
              <div className="sticky top-24 flex flex-col gap-5 rounded-2xl border border-sky-400/40 bg-gradient-to-b from-sky-400/15 to-[oklch(0.2_0.045_262)] p-6 md:p-8">
                <div>
                  <p className="text-sm text-slate-300">Inversión estimada</p>
                  <p className="mt-1 font-[family-name:var(--font-heading)] text-3xl font-bold md:text-4xl">
                    {formatoCOP.format(estimado.minimo)}
                  </p>
                  <p className="text-sm text-slate-300">
                    hasta <span className="font-semibold text-white">{formatoCOP.format(estimado.maximo)}</span>
                    {esMensual ? ' /mes' : ''}
                  </p>
                  <p className="mt-3 text-sm text-slate-300">
                    {paquete.nombre} · Nivel {nivel.nombre.toLowerCase()}
                    {estimado.extrasTotal > 0 && <> · Adicionales {formatoCOP.format(estimado.extrasTotal)}</>}
                  </p>
                </div>
                <ul className="flex flex-col gap-2 text-sm">
                  {['Cotización formal gratuita', 'Anticipo 50% y saldo contra entrega', 'Dominio y código a tu nombre'].map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <ShieldCheck className="size-4 shrink-0 text-emerald-400" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => document.querySelector<HTMLFormElement>('#cotizar form')?.requestSubmit()}
                  className="hidden items-center justify-center gap-2 rounded-full bg-sky-500 px-6 py-3 font-semibold text-white transition-transform hover:scale-[1.02] lg:inline-flex"
                >
                  <Send className="size-4" aria-hidden="true" />
                  Enviar por WhatsApp
                </button>
                <a
                  href={`mailto:${siteConfig.correo}?subject=${encodeURIComponent('Solicitud de cotización URVICOD')}&body=${encodeURIComponent(mensaje)}`}
                  className="inline-flex items-center justify-center gap-2 text-center text-sm text-slate-300 underline-offset-4 hover:text-white hover:underline"
                >
                  <Mail className="size-4" aria-hidden="true" /> o enviarla por correo
                </a>
                <p className="text-xs leading-relaxed text-slate-400">
                  Valores referenciales en COP, no incluyen dominio/hosting ni costos de terceros. El precio final se confirma por
                  escrito tras revisar el alcance. Cotización válida 15 días.
                </p>
              </div>
            </aside>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
