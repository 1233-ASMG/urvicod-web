'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { Ban, Eye, MapPin, RefreshCw, Search, ShieldCheck, Unlock } from 'lucide-react'
import { CLAVE_NO_REGISTRAR } from '@/components/registro-actividad'

type Visita = {
  id: string
  ip: string
  pais: string | null
  region: string | null
  ciudad: string | null
  latitud: number | null
  longitud: number | null
  navegador: string | null
  sistema: string | null
  dispositivo: 'movil' | 'tableta' | 'computador' | null
  idioma: string | null
  pantalla: string | null
  referente: string | null
  rutas: string[]
  paginas: number
  entrada: string
  ultima_actividad: string
}

type Bloqueada = { ip: string; motivo: string | null; creado_en: string }

const PERIODOS = [
  { dias: 1, etiqueta: '24 horas' },
  { dias: 7, etiqueta: '7 días' },
  { dias: 30, etiqueta: '30 días' },
] as const

const DISPOSITIVO: Record<string, string> = { movil: 'Celular', tableta: 'Tableta', computador: 'Computador' }

function horaBogota(valor: string): string {
  return new Intl.DateTimeFormat('es-CO', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Bogota' }).format(
    new Date(valor),
  )
}

/** Duración de la visita: desde que entró hasta la última señal de actividad. */
function duracion(v: Visita): string {
  const s = Math.max(0, Math.round((new Date(v.ultima_actividad).getTime() - new Date(v.entrada).getTime()) / 1000))
  if (s < 5) return 'menos de 5 s'
  if (s < 60) return `${s} s`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m} min ${s % 60} s`
  return `${Math.floor(m / 60)} h ${m % 60} min`
}

function segundos(v: Visita): number {
  return (new Date(v.ultima_actividad).getTime() - new Date(v.entrada).getTime()) / 1000
}

function ubicacion(v: Visita): string {
  return [v.ciudad, v.region, v.pais].filter(Boolean).join(', ') || 'Desconocida'
}

function origen(referente: string | null): string {
  if (!referente) return 'Directo'
  try {
    return new URL(referente).hostname.replace(/^www\./, '')
  } catch {
    return referente
  }
}

/**
 * Cuadro de visitas del portal (solo administradores). Muestra quién entró a la web, a qué hora,
 * cuánto se quedó, desde dónde y con qué dispositivo, y permite bloquear o desbloquear una IP.
 */
export function PanelVisitas({ supabase, miIp }: { supabase: SupabaseClient; miIp: string | null }) {
  const [dias, setDias] = useState<number>(7)
  const [visitas, setVisitas] = useState<Visita[]>([])
  const [bloqueadas, setBloqueadas] = useState<Bloqueada[]>([])
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [filtro, setFiltro] = useState('')
  const [abierta, setAbierta] = useState<string | null>(null)
  const [ipManual, setIpManual] = useState('')
  const [dispositivoExcluido, setDispositivoExcluido] = useState(false)

  useEffect(() => {
    // Quien administra el portal no se cuenta como visitante: se marca este dispositivo al entrar.
    try {
      localStorage.setItem(CLAVE_NO_REGISTRAR, '1')
      setDispositivoExcluido(true)
    } catch {
      setDispositivoExcluido(false)
    }
  }, [])

  const cargar = useCallback(async () => {
    setCargando(true)
    setError(null)
    const desde = new Date(Date.now() - dias * 86_400_000).toISOString()
    const [v, b] = await Promise.all([
      supabase
        .from('visitas')
        .select(
          'id, ip, pais, region, ciudad, latitud, longitud, navegador, sistema, dispositivo, idioma, pantalla, referente, rutas, paginas, entrada, ultima_actividad',
        )
        .gte('entrada', desde)
        .order('entrada', { ascending: false })
        .limit(1000),
      supabase.from('ips_bloqueadas').select('ip, motivo, creado_en').order('creado_en', { ascending: false }),
    ])
    if (v.error || b.error) {
      setError('No se pudieron cargar las visitas. ¿Ya corriste la migración y estás en la tabla administradores?')
    } else {
      setVisitas((v.data ?? []) as Visita[])
      setBloqueadas(((b.data ?? []) as Bloqueada[]).map((x) => ({ ...x, ip: x.ip.replace(/\/\d+$/, '') })))
    }
    setCargando(false)
  }, [dias, supabase])

  useEffect(() => {
    void cargar()
  }, [cargar])

  const ipsBloqueadas = useMemo(() => new Set(bloqueadas.map((b) => b.ip)), [bloqueadas])

  const filtradas = useMemo(() => {
    const q = filtro.trim().toLowerCase()
    if (!q) return visitas
    return visitas.filter((v) =>
      [v.ip, ubicacion(v), v.navegador, v.sistema, v.dispositivo, origen(v.referente), v.rutas.join(' ')]
        .join(' ')
        .toLowerCase()
        .includes(q),
    )
  }, [visitas, filtro])

  const resumen = useMemo(() => {
    const ips = new Set(visitas.map((v) => v.ip))
    const promedio = visitas.length ? visitas.reduce((t, v) => t + segundos(v), 0) / visitas.length : 0
    return { total: visitas.length, ips: ips.size, promedio: Math.round(promedio) }
  }, [visitas])

  async function bloquear(ip: string) {
    if (ip === miIp) {
      window.alert('Esa es tu IP actual. Si la bloqueas, tú tampoco podrás entrar a la web.')
      return
    }
    const motivo = window.prompt(
      `Bloquear ${ip}.\n\nEsa conexión verá "Acceso restringido" en toda la web (la activación de licencias sigue funcionando).\nOjo: si es una IP compartida (empresa, universidad, datos móviles) bloquea a todos los que salen por ella.\n\nMotivo (opcional):`,
      '',
    )
    if (motivo === null) return
    const { data: { user } } = await supabase.auth.getUser()
    const { error: e } = await supabase
      .from('ips_bloqueadas')
      .insert({ ip, motivo: motivo.trim().slice(0, 200) || null, bloqueada_por: user?.id })
    if (e) window.alert(e.code === '23505' ? 'Esa IP ya estaba bloqueada.' : 'No se pudo bloquear. Revisa que la IP sea válida.')
    await cargar()
  }

  async function desbloquear(ip: string) {
    if (!window.confirm(`¿Desbloquear ${ip}? Podrá volver a entrar en unos 30 segundos.`)) return
    const { error: e } = await supabase.from('ips_bloqueadas').delete().eq('ip', ip)
    if (e) window.alert('No se pudo desbloquear.')
    await cargar()
  }

  async function bloquearManual(evento: React.FormEvent) {
    evento.preventDefault()
    const ip = ipManual.trim().toLowerCase()
    if (!ip) return
    await bloquear(ip)
    setIpManual('')
  }

  function alternarDispositivo() {
    try {
      if (dispositivoExcluido) localStorage.removeItem(CLAVE_NO_REGISTRAR)
      else localStorage.setItem(CLAVE_NO_REGISTRAR, '1')
      setDispositivoExcluido(!dispositivoExcluido)
    } catch {
      window.alert('Este navegador no permite guardar la preferencia.')
    }
  }

  return (
    <section aria-labelledby="titulo-visitas" className="mb-10 rounded-2xl border border-emerald-400/30 bg-emerald-500/5 p-5">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 id="titulo-visitas" className="font-heading flex items-center gap-2 text-lg text-white">
            <Eye className="size-5 text-emerald-300" aria-hidden="true" />
            Visitas a la web
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-texto-suave">
            Personas reales (sin robots) que abrieron urvicod-web. Hora de Colombia. Se borran solas a los 30 días.
            La ubicación es aproximada (ciudad), calculada a partir de la IP.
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

      <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-borde bg-black/20 p-3 text-xs text-slate-300">
        <ShieldCheck className="size-4 text-emerald-300" aria-hidden="true" />
        <span>
          Tu IP ahora: <code className="text-emerald-200">{miIp ?? 'desconocida'}</code> ·{' '}
          {dispositivoExcluido ? 'Este dispositivo no se cuenta como visita.' : 'Este dispositivo SÍ se cuenta como visita.'}
        </span>
        <button type="button" onClick={alternarDispositivo} className="ml-auto rounded-md border border-borde px-2 py-1 hover:bg-white/5">
          {dispositivoExcluido ? 'Volver a contarlo' : 'No contar este dispositivo'}
        </button>
      </div>

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        {[
          ['Visitas', resumen.total],
          ['IPs distintas', resumen.ips],
          ['Duración promedio', resumen.promedio < 60 ? `${resumen.promedio} s` : `${Math.round(resumen.promedio / 60)} min`],
        ].map(([etiqueta, valor]) => (
          <div key={etiqueta} className="rounded-xl border border-borde bg-tarjeta/60 p-3">
            <p className="text-xs text-texto-suave">{etiqueta}</p>
            <p className="font-heading text-2xl text-white">{valor}</p>
          </div>
        ))}
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-lg border border-borde p-1" role="tablist" aria-label="Periodo">
          {PERIODOS.map((p) => (
            <button
              key={p.dias}
              type="button"
              role="tab"
              aria-selected={dias === p.dias}
              onClick={() => setDias(p.dias)}
              className={`rounded-md px-3 py-1 text-xs ${dias === p.dias ? 'bg-emerald-500 font-semibold text-slate-950' : 'text-slate-200 hover:bg-white/5'}`}
            >
              {p.etiqueta}
            </button>
          ))}
        </div>
        <label className="relative min-w-[12rem] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-texto-suave" aria-hidden="true" />
          <span className="sr-only">Buscar visitas</span>
          <input
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            placeholder="Buscar IP, ciudad, navegador, página…"
            className="w-full rounded-lg border border-borde bg-black/20 py-2 pr-3 pl-9 text-sm text-white placeholder:text-slate-500"
          />
        </label>
      </div>

      {error && <p className="mb-3 rounded-lg border border-red-400/40 bg-red-500/10 p-3 text-sm text-red-100">{error}</p>}

      <div className="overflow-x-auto rounded-xl border border-borde">
        <table className="w-full min-w-[56rem] text-left text-sm">
          <thead className="bg-black/30 text-xs text-texto-suave uppercase">
            <tr>
              <th className="px-3 py-2">Entró</th>
              <th className="px-3 py-2">Duración</th>
              <th className="px-3 py-2">IP</th>
              <th className="px-3 py-2">Ubicación</th>
              <th className="px-3 py-2">Dispositivo</th>
              <th className="px-3 py-2">Páginas</th>
              <th className="px-3 py-2">Llegó desde</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {filtradas.length === 0 && (
              <tr>
                <td colSpan={8} className="px-3 py-6 text-center text-texto-suave">
                  {cargando ? 'Cargando…' : 'Sin visitas en este periodo.'}
                </td>
              </tr>
            )}
            {filtradas.map((v) => {
              const bloqueada = ipsBloqueadas.has(v.ip)
              const esMia = v.ip === miIp
              return (
                <tr key={v.id} className="border-t border-borde align-top">
                  <td className="px-3 py-2 whitespace-nowrap text-slate-200">{horaBogota(v.entrada)}</td>
                  <td className="px-3 py-2 whitespace-nowrap text-slate-200">{duracion(v)}</td>
                  <td className="px-3 py-2">
                    <code className="text-xs text-emerald-200">{v.ip}</code>
                    {bloqueada && <span className="ml-1 rounded bg-red-500/20 px-1.5 text-[10px] text-red-200">bloqueada</span>}
                    {esMia && <span className="ml-1 rounded bg-sky-500/20 px-1.5 text-[10px] text-sky-200">tú</span>}
                  </td>
                  <td className="px-3 py-2 text-slate-200">
                    {ubicacion(v)}
                    {v.latitud !== null && v.longitud !== null && (
                      <a
                        href={`https://www.openstreetmap.org/?mlat=${v.latitud}&mlon=${v.longitud}#map=11/${v.latitud}/${v.longitud}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-1 inline-flex items-center text-xs text-sky-300 hover:underline"
                        title="Ver en el mapa (aproximado)"
                      >
                        <MapPin className="size-3" aria-hidden="true" />
                        mapa
                      </a>
                    )}
                  </td>
                  <td className="px-3 py-2 text-slate-200">
                    {DISPOSITIVO[v.dispositivo ?? ''] ?? '—'} · {v.sistema ?? '—'} · {v.navegador ?? '—'}
                    <span className="block text-xs text-texto-suave">
                      {[v.pantalla, v.idioma].filter(Boolean).join(' · ')}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-slate-200">
                    <button type="button" onClick={() => setAbierta(abierta === v.id ? null : v.id)} className="text-sky-300 hover:underline">
                      {v.paginas} {v.paginas === 1 ? 'página' : 'páginas'}
                    </button>
                    {abierta === v.id && (
                      <ol className="mt-1 list-decimal pl-4 text-xs text-texto-suave">
                        {v.rutas.map((r, i) => (
                          <li key={`${r}-${i}`}>{r}</li>
                        ))}
                      </ol>
                    )}
                  </td>
                  <td className="px-3 py-2 text-slate-200">{origen(v.referente)}</td>
                  <td className="px-3 py-2 text-right whitespace-nowrap">
                    {bloqueada ? (
                      <button type="button" onClick={() => void desbloquear(v.ip)} className="inline-flex items-center gap-1 rounded-md border border-borde px-2 py-1 text-xs text-slate-200 hover:bg-white/5">
                        <Unlock className="size-3" aria-hidden="true" /> Desbloquear
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={esMia}
                        onClick={() => void bloquear(v.ip)}
                        className="inline-flex items-center gap-1 rounded-md border border-red-400/40 px-2 py-1 text-xs text-red-200 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Ban className="size-3" aria-hidden="true" /> Bloquear
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <form onSubmit={bloquearManual} className="rounded-xl border border-borde bg-tarjeta/60 p-4">
          <h3 className="mb-2 text-sm font-semibold text-white">Bloquear una IP a mano</h3>
          <div className="flex gap-2">
            <label className="flex-1">
              <span className="sr-only">IP a bloquear</span>
              <input
                value={ipManual}
                onChange={(e) => setIpManual(e.target.value)}
                placeholder="Ej. 203.0.113.5"
                className="w-full rounded-lg border border-borde bg-black/20 px-3 py-2 text-sm text-white placeholder:text-slate-500"
              />
            </label>
            <button type="submit" className="rounded-lg bg-red-500 px-3 py-2 text-sm font-semibold text-white hover:bg-red-400">
              Bloquear
            </button>
          </div>
        </form>

        <div className="rounded-xl border border-borde bg-tarjeta/60 p-4">
          <h3 className="mb-2 text-sm font-semibold text-white">IPs bloqueadas ({bloqueadas.length})</h3>
          {bloqueadas.length === 0 ? (
            <p className="text-sm text-texto-suave">Ninguna.</p>
          ) : (
            <ul className="space-y-1 text-sm">
              {bloqueadas.map((b) => (
                <li key={b.ip} className="flex items-center justify-between gap-2">
                  <span>
                    <code className="text-red-200">{b.ip}</code>{' '}
                    <span className="text-xs text-texto-suave">
                      {horaBogota(b.creado_en)}
                      {b.motivo ? ` · ${b.motivo}` : ''}
                    </span>
                  </span>
                  <button type="button" onClick={() => void desbloquear(b.ip)} className="text-xs text-sky-300 hover:underline">
                    Desbloquear
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
