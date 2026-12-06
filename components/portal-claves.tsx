'use client'

import { useCallback, useEffect, useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { Ban, Check, Copy, KeyRound, RefreshCw, Shuffle } from 'lucide-react'
import { NOMBRE_PRODUCTO_LICENCIA, PRODUCTOS_LICENCIA, type ProductoLicencia } from '@/lib/licencias-tipos'

type Activacion = { id: string; equipo_id: string; estado: 'activa' | 'liberada'; creado_en: string; ultima_verificacion: string | null }

type FilaClave = {
  id: string
  clave: string
  producto: ProductoLicencia
  nit: string
  razon_social: string
  cupo_usuarios: number
  actualizaciones_hasta: string | null
  version_max: number | null
  estado: 'disponible' | 'activa' | 'anulada'
  motivo_anulacion: string | null
  traslados_por_anio: number
  traslados_extra: number
  creado_en: string
  activaciones: Activacion[]
}

const formularioVacio = {
  producto: 'dalmata' as ProductoLicencia,
  nit: '',
  razonSocial: '',
  email: '',
  usuarios: '3',
  actualizacionesHasta: '2027-12-31',
  versionMax: '1',
  cantidad: '1',
}

function fecha(valor: string | null): string {
  if (!valor) return '—'
  const f = new Date(valor)
  if (Number.isNaN(f.getTime())) return valor
  return new Intl.DateTimeFormat('es-CO', { dateStyle: 'short', timeZone: 'America/Bogota' }).format(f)
}

const ETIQUETA_ESTADO: Record<FilaClave['estado'], string> = {
  disponible: 'Sin activar',
  activa: 'Activa',
  anulada: 'Anulada',
}

/**
 * Claves de producto (plan B): el vendedor las genera y se las entrega al cliente; el programa
 * se activa solo por internet. Aquí se ve en qué PC está cada clave y se anula o se autoriza un traslado.
 */
export function PortalClaves({ supabase }: { supabase: SupabaseClient }) {
  const [formulario, setFormulario] = useState(formularioVacio)
  const [generando, setGenerando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [nuevas, setNuevas] = useState<string[]>([])
  const [copiada, setCopiada] = useState<string | null>(null)
  const [filas, setFilas] = useState<FilaClave[]>([])
  const [cargando, setCargando] = useState(false)
  const [errorTabla, setErrorTabla] = useState<string | null>(null)
  const [filtro, setFiltro] = useState('')
  const esDalmata = formulario.producto === 'dalmata'

  const cargar = useCallback(async () => {
    setCargando(true)
    setErrorTabla(null)
    const { data, error: e } = await supabase
      .from('claves_producto')
      .select(
        'id, clave, producto, nit, razon_social, cupo_usuarios, actualizaciones_hasta, version_max, estado, motivo_anulacion, traslados_por_anio, traslados_extra, creado_en, activaciones(id, equipo_id, estado, creado_en, ultima_verificacion)',
      )
      .order('creado_en', { ascending: false })
      .limit(500)
    if (e) {
      setErrorTabla('No se pudieron cargar las claves.')
      setFilas([])
    } else {
      setFilas((data ?? []) as FilaClave[])
    }
    setCargando(false)
  }, [supabase])

  useEffect(() => {
    void cargar()
  }, [cargar])

  async function generar(evento: React.FormEvent) {
    evento.preventDefault()
    setGenerando(true)
    setError(null)
    setNuevas([])
    try {
      const r = await fetch('/api/licencias/claves', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          producto: formulario.producto,
          nit: formulario.nit,
          razonSocial: formulario.razonSocial,
          email: formulario.email,
          usuarios: Number(formulario.usuarios),
          actualizacionesHasta: formulario.actualizacionesHasta,
          versionMax: Number(formulario.versionMax),
          cantidad: Number(formulario.cantidad),
        }),
      })
      const cuerpo = (await r.json()) as { ok: boolean; error?: string; claves?: { clave: string }[] }
      if (!r.ok || !cuerpo.ok || !cuerpo.claves) setError(cuerpo.error ?? 'No se pudieron generar las claves.')
      else {
        setNuevas(cuerpo.claves.map((c) => c.clave))
        await cargar()
      }
    } catch {
      setError('Sin conexión con el servidor.')
    } finally {
      setGenerando(false)
    }
  }

  async function copiar(texto: string) {
    await navigator.clipboard.writeText(texto)
    setCopiada(texto)
    setTimeout(() => setCopiada(null), 1500)
  }

  async function anular(fila: FilaClave) {
    const motivo = window.prompt(
      `Anular ${fila.clave} (${fila.razon_social}).\nEscribe el motivo: devolucion, fraude u otro.\n\n• fraude: el programa se bloquea en la próxima revisión.\n• devolucion / otro: deja de recibir actualizaciones y muestra un aviso.`,
      'devolucion',
    )
    if (!motivo) return
    const m = motivo.trim().toLowerCase().replace('ó', 'o')
    if (!['devolucion', 'fraude', 'otro'].includes(m)) {
      window.alert('Motivo no válido. Usa: devolucion, fraude u otro.')
      return
    }
    const { error: e } = await supabase.rpc('anular_clave', { p_id: fila.id, p_motivo: m })
    if (e) window.alert('No se pudo anular la clave.')
    await cargar()
  }

  async function trasladar(fila: FilaClave) {
    if (!window.confirm(`Autorizar traslado de ${fila.clave}: se libera el PC actual y el cliente podrá activarla en otro. ¿Continuar?`)) return
    const { error: e } = await supabase.rpc('autorizar_traslado', { p_id: fila.id })
    if (e) window.alert('No se pudo autorizar el traslado.')
    await cargar()
  }

  const visibles = filas.filter((f) => {
    const t = filtro.trim().toLowerCase()
    return !t || f.clave.toLowerCase().includes(t) || f.nit.includes(t) || f.razon_social.toLowerCase().includes(t)
  })
  const porNit = formulario.nit.replace(/\D/g, '')
  const existentes = porNit ? filas.filter((f) => f.nit === porNit && f.producto === formulario.producto && f.estado !== 'anulada') : []

  return (
    <section aria-labelledby="titulo-claves" className="mb-12">
      <h2 id="titulo-claves" className="font-heading text-lg text-white">
        Claves de producto (activación por internet)
      </h2>
      <p className="mt-1 mb-5 max-w-3xl text-sm text-texto-suave">
        Genera una clave por cada PC vendido y envíasela al cliente. Al instalar, la escribe en el programa y se activa solo. La
        misma clave no sirve en dos computadores a la vez. Si el cliente no tiene internet, usa la licencia manual de abajo.
      </p>

      <form onSubmit={generar} className="grid gap-4 rounded-2xl border border-borde bg-tarjeta/40 p-4 md:grid-cols-3 md:p-6">
        <label className="block text-sm">
          <span className="mb-1.5 block text-texto-suave">Software</span>
          <select
            value={formulario.producto}
            onChange={(e) => setFormulario({ ...formularioVacio, producto: e.target.value as ProductoLicencia })}
            className="w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 text-sm text-texto"
          >
            {PRODUCTOS_LICENCIA.map((p) => (
              <option key={p} value={p}>
                {NOMBRE_PRODUCTO_LICENCIA[p]}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block text-texto-suave">NIT</span>
          <input
            required
            value={formulario.nit}
            onChange={(e) => setFormulario((f) => ({ ...f, nit: e.target.value }))}
            maxLength={20}
            className="w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 text-sm text-texto"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block text-texto-suave">Razón social</span>
          <input
            required
            value={formulario.razonSocial}
            onChange={(e) => setFormulario((f) => ({ ...f, razonSocial: e.target.value }))}
            maxLength={200}
            className="w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 text-sm text-texto"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block text-texto-suave">Correo del cliente (opcional)</span>
          <input
            type="email"
            value={formulario.email}
            onChange={(e) => setFormulario((f) => ({ ...f, email: e.target.value }))}
            maxLength={200}
            className="w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 text-sm text-texto"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block text-texto-suave">{esDalmata ? 'Usuarios' : 'Equipos (informativo)'}</span>
          <input
            type="number"
            min={1}
            max={500}
            required
            value={formulario.usuarios}
            onChange={(e) => setFormulario((f) => ({ ...f, usuarios: e.target.value }))}
            className="w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 text-sm text-texto"
          />
        </label>
        {esDalmata ? (
          <label className="block text-sm">
            <span className="mb-1.5 block text-texto-suave">Actualizaciones hasta</span>
            <input
              type="date"
              required
              value={formulario.actualizacionesHasta}
              onChange={(e) => setFormulario((f) => ({ ...f, actualizacionesHasta: e.target.value }))}
              className="w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 text-sm text-texto"
            />
          </label>
        ) : (
          <label className="block text-sm">
            <span className="mb-1.5 block text-texto-suave">Versión máxima</span>
            <input
              type="number"
              min={1}
              max={99}
              required
              value={formulario.versionMax}
              onChange={(e) => setFormulario((f) => ({ ...f, versionMax: e.target.value }))}
              className="w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 text-sm text-texto"
            />
          </label>
        )}
        <label className="block text-sm">
          <span className="mb-1.5 block text-texto-suave">Cantidad de claves (una por PC)</span>
          <input
            type="number"
            min={1}
            max={20}
            required
            value={formulario.cantidad}
            onChange={(e) => setFormulario((f) => ({ ...f, cantidad: e.target.value }))}
            className="w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 text-sm text-texto"
          />
        </label>
        <div className="flex items-end md:col-span-2">
          <button
            type="submit"
            disabled={generando}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-400 disabled:opacity-60"
          >
            <KeyRound className="size-4" aria-hidden="true" />
            {generando ? 'Generando…' : 'Generar claves'}
          </button>
        </div>
        {existentes.length > 0 && (
          <p className="rounded-md border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-100 md:col-span-3" role="status">
            Este NIT ya tiene {existentes.length} clave(s) de {NOMBRE_PRODUCTO_LICENCIA[formulario.producto]} sin anular. Revisa la lista
            antes de emitir otra.
          </p>
        )}
        {error && (
          <p className="rounded-md border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200 md:col-span-3" role="alert">
            {error}
          </p>
        )}
        {nuevas.length > 0 && (
          <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3 md:col-span-3">
            <p className="mb-2 text-sm text-emerald-100">Claves generadas. Envíaselas al cliente (una por computador):</p>
            <ul className="space-y-1.5">
              {nuevas.map((c) => (
                <li key={c} className="flex items-center gap-2 font-mono text-sm text-white">
                  {c}
                  <button type="button" onClick={() => void copiar(c)} className="rounded p-1 hover:bg-white/10" aria-label={`Copiar ${c}`}>
                    {copiada === c ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </form>

      <div className="mt-6 mb-3 flex flex-wrap items-center gap-3">
        <input
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
          placeholder="Buscar por clave, NIT o razón social"
          className="w-full max-w-sm rounded-lg border border-borde bg-fondo px-3 py-2 text-sm text-texto"
        />
        <button
          type="button"
          onClick={() => void cargar()}
          className="inline-flex items-center gap-2 rounded-lg border border-borde px-3 py-2 text-sm text-slate-200 hover:bg-white/5"
        >
          <RefreshCw className={`size-4 ${cargando ? 'animate-spin' : ''}`} aria-hidden="true" />
          Actualizar
        </button>
      </div>
      {errorTabla && <p className="mb-3 text-sm text-red-200">{errorTabla}</p>}
      <div className="overflow-x-auto rounded-2xl border border-borde">
        <table className="w-full min-w-[56rem] text-left text-sm">
          <thead className="bg-white/5 text-xs text-texto-suave uppercase">
            <tr>
              <th className="px-3 py-2">Clave</th>
              <th className="px-3 py-2">Cliente</th>
              <th className="px-3 py-2">Estado</th>
              <th className="px-3 py-2">PC activo</th>
              <th className="px-3 py-2">Activaciones (año)</th>
              <th className="px-3 py-2">Última revisión</th>
              <th className="px-3 py-2">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {visibles.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-texto-suave">
                  {cargando ? 'Cargando…' : 'Todavía no hay claves.'}
                </td>
              </tr>
            )}
            {visibles.map((f) => {
              const activa = f.activaciones.find((a) => a.estado === 'activa')
              const haceUnAnio = Date.now() - 365 * 24 * 3600 * 1000
              const enElAnio = f.activaciones.filter((a) => new Date(a.creado_en).getTime() > haceUnAnio).length
              const permitidas = 1 + f.traslados_por_anio + f.traslados_extra
              return (
                <tr key={f.id} className="border-t border-borde">
                  <td className="px-3 py-2 font-mono text-xs text-white">
                    {f.clave}
                    <span className="block text-texto-suave">{NOMBRE_PRODUCTO_LICENCIA[f.producto]}</span>
                  </td>
                  <td className="px-3 py-2">
                    {f.razon_social}
                    <span className="block text-xs text-texto-suave">NIT {f.nit}</span>
                  </td>
                  <td className="px-3 py-2">
                    {ETIQUETA_ESTADO[f.estado]}
                    {f.motivo_anulacion && <span className="block text-xs text-texto-suave">{f.motivo_anulacion}</span>}
                  </td>
                  <td className="px-3 py-2 font-mono text-xs">{activa ? activa.equipo_id : '—'}</td>
                  <td className={`px-3 py-2 ${enElAnio >= permitidas ? 'text-amber-200' : ''}`}>
                    {enElAnio} de {permitidas}
                  </td>
                  <td className="px-3 py-2 text-xs">{fecha(activa?.ultima_verificacion ?? null)}</td>
                  <td className="px-3 py-2">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => void copiar(f.clave)}
                        className="rounded border border-borde p-1.5 hover:bg-white/5"
                        aria-label={`Copiar ${f.clave}`}
                        title="Copiar clave"
                      >
                        {copiada === f.clave ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
                      </button>
                      {f.estado !== 'anulada' && (
                        <>
                          <button
                            type="button"
                            onClick={() => void trasladar(f)}
                            className="rounded border border-borde p-1.5 hover:bg-white/5"
                            aria-label={`Autorizar traslado de ${f.clave}`}
                            title="Autorizar traslado a otro PC"
                          >
                            <Shuffle className="size-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void anular(f)}
                            className="rounded border border-red-400/40 p-1.5 text-red-200 hover:bg-red-500/10"
                            aria-label={`Anular ${f.clave}`}
                            title="Anular clave"
                          >
                            <Ban className="size-4" aria-hidden="true" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}
