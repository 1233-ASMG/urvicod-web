'use client'

import { useCallback, useEffect, useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { Download, RefreshCw } from 'lucide-react'
import { NOMBRE_PRODUCTO_LICENCIA, PRODUCTOS_LICENCIA, type ProductoLicencia } from '@/lib/licencias-tipos'

type Resumen = {
  producto: ProductoLicencia
  total: number
  ultimos_7: number
  ultimos_30: number
  primera: string | null
  ultima: string | null
}
type Descarga = { id: number; producto: ProductoLicencia; version: string | null; pais: string | null; ciudad: string | null; creado_en: string }
type InstaladorGitHub = { version: string; archivo: string; descargas: number; publicado: string | null }
type DatosGitHub = Record<ProductoLicencia, InstaladorGitHub[]>

function fechaHora(valor: string | null, conHora = true): string {
  if (!valor) return '—'
  return new Intl.DateTimeFormat('es-CO', {
    dateStyle: 'short',
    ...(conHora ? { timeStyle: 'short' } : {}),
    timeZone: 'America/Bogota',
  }).format(new Date(valor))
}

/**
 * Cuadro de descargas de los instaladores (solo administradores). Dos fuentes:
 * - Web: cada clic en "Descargar instalador" de urvicod-web, con fecha y ciudad (desde que existe este registro).
 * - GitHub: el contador oficial de cada archivo .exe (incluye descargas anteriores y enlaces directos, sin fechas).
 */
export function PanelDescargas({ supabase }: { supabase: SupabaseClient }) {
  const [resumen, setResumen] = useState<Resumen[]>([])
  const [recientes, setRecientes] = useState<Descarga[]>([])
  const [github, setGithub] = useState<DatosGitHub | null>(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [errorGithub, setErrorGithub] = useState<string | null>(null)

  const cargar = useCallback(async () => {
    setCargando(true)
    setError(null)
    setErrorGithub(null)
    const [r, d, g] = await Promise.all([
      supabase.rpc('resumen_descargas'),
      supabase.from('descargas').select('id, producto, version, pais, ciudad, creado_en').order('creado_en', { ascending: false }).limit(50),
      fetch('/api/panel/descargas-github')
        .then((res) => res.json() as Promise<{ ok: boolean; error?: string } & Partial<DatosGitHub>>)
        .catch(() => ({ ok: false as const, error: 'Sin conexión.' })),
    ])
    if (r.error || d.error) setError('No se pudieron cargar las descargas. ¿Ya corriste la migración?')
    else {
      setResumen((r.data ?? []) as Resumen[])
      setRecientes((d.data ?? []) as Descarga[])
    }
    if (g.ok && 'dalmata' in g && g.dalmata && g.smartparking) setGithub({ dalmata: g.dalmata, smartparking: g.smartparking })
    else setErrorGithub(g.error ?? 'No se pudo consultar GitHub.')
    setCargando(false)
  }, [supabase])

  useEffect(() => {
    void cargar()
  }, [cargar])

  return (
    <section aria-labelledby="titulo-descargas" className="mb-10 rounded-2xl border border-violet-400/30 bg-violet-500/5 p-5">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 id="titulo-descargas" className="font-heading flex items-center gap-2 text-lg text-white">
            <Download className="size-5 text-violet-300" aria-hidden="true" />
            Descargas de instaladores
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-texto-suave">
            <strong className="text-slate-200">Web</strong>: clics en “Descargar instalador” de urvicod-web, con fecha (se cuenta una vez cada
            10 min por persona). <strong className="text-slate-200">GitHub</strong>: contador oficial del archivo, incluye descargas
            anteriores y por enlace directo.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void cargar()}
          className="inline-flex items-center gap-2 self-start rounded-lg border border-borde px-3 py-2 text-sm text-slate-200 hover:bg-white/5"
        >
          <RefreshCw className={`size-4 ${cargando ? 'animate-spin' : ''}`} aria-hidden="true" />
          Actualizar
        </button>
      </div>

      {error && <p className="mb-3 rounded-lg border border-red-400/40 bg-red-500/10 p-3 text-sm text-red-100">{error}</p>}

      <div className="mb-6 grid gap-4 md:grid-cols-2">
        {PRODUCTOS_LICENCIA.map((producto) => {
          const r = resumen.find((x) => x.producto === producto)
          const archivos = github?.[producto] ?? []
          const totalGithub = archivos.reduce((t, a) => t + a.descargas, 0)
          return (
            <div key={producto} className="rounded-xl border border-borde bg-tarjeta/60 p-4">
              <h3 className="mb-3 font-semibold text-white">{NOMBRE_PRODUCTO_LICENCIA[producto]}</h3>
              <div className="mb-3 grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-texto-suave">Desde la web</p>
                  <p className="font-heading text-3xl text-white">{r?.total ?? 0}</p>
                  <p className="text-xs text-texto-suave">
                    7 días: {r?.ultimos_7 ?? 0} · 30 días: {r?.ultimos_30 ?? 0}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-texto-suave">Total en GitHub</p>
                  <p className="font-heading text-3xl text-white">{github ? totalGithub : '—'}</p>
                  <p className="text-xs text-texto-suave">todas las versiones</p>
                </div>
              </div>
              <p className="mb-2 text-xs text-texto-suave">
                Primera: {fechaHora(r?.primera ?? null)} · Última: {fechaHora(r?.ultima ?? null)}
              </p>
              {archivos.length > 0 && (
                <ul className="space-y-1 border-t border-borde pt-2 text-xs text-slate-300">
                  {archivos.map((a) => (
                    <li key={a.archivo} className="flex justify-between gap-2">
                      <span>
                        v{a.version} <span className="text-texto-suave">· publicada {fechaHora(a.publicado, false)}</span>
                      </span>
                      <span className="font-semibold">{a.descargas}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )
        })}
      </div>
      {errorGithub && <p className="mb-4 text-xs text-amber-200">GitHub: {errorGithub}</p>}

      <h3 className="mb-2 text-sm font-semibold text-white">Últimas descargas desde la web</h3>
      <div className="overflow-x-auto rounded-xl border border-borde">
        <table className="w-full min-w-[32rem] text-left text-sm">
          <thead className="bg-black/30 text-xs text-texto-suave uppercase">
            <tr>
              <th className="px-3 py-2">Fecha</th>
              <th className="px-3 py-2">Programa</th>
              <th className="px-3 py-2">Versión</th>
              <th className="px-3 py-2">Ubicación</th>
            </tr>
          </thead>
          <tbody>
            {recientes.length === 0 && (
              <tr>
                <td colSpan={4} className="px-3 py-6 text-center text-texto-suave">
                  {cargando ? 'Cargando…' : 'Todavía no hay descargas registradas.'}
                </td>
              </tr>
            )}
            {recientes.map((d) => (
              <tr key={d.id} className="border-t border-borde">
                <td className="px-3 py-2 whitespace-nowrap text-slate-200">{fechaHora(d.creado_en)}</td>
                <td className="px-3 py-2 text-slate-200">{NOMBRE_PRODUCTO_LICENCIA[d.producto]}</td>
                <td className="px-3 py-2 text-slate-200">{d.version ? `v${d.version}` : '—'}</td>
                <td className="px-3 py-2 text-slate-200">{[d.ciudad, d.pais].filter(Boolean).join(', ') || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
