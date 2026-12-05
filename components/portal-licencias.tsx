'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { Check, Copy, Download, KeyRound, LogOut, RefreshCw, Search } from 'lucide-react'
import type { LicenciaFila } from '@/lib/licencias-tipos'
import { crearClienteBrowser } from '@/lib/supabase/browser'
import { supabaseConfiguradoEnCliente } from '@/lib/supabase/env'

type Producto = 'dalmata' | 'smartparking'

type Formulario = {
  producto: Producto
  email: string
  versionMax: string
  venceEl: string
  equipo: string
  nit: string
  razonSocial: string
  usuarios: string
  actualizacionesHasta: string
}

const formularioVacio: Formulario = {
  producto: 'dalmata',
  email: '',
  versionMax: '1',
  venceEl: '',
  equipo: '',
  nit: '',
  razonSocial: '',
  usuarios: '3',
  actualizacionesHasta: '2027-12-31',
}

function formatearFecha(valor: string): string {
  const fecha = new Date(valor)
  if (Number.isNaN(fecha.getTime())) return valor
  return new Intl.DateTimeFormat('es-CO', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'America/Bogota',
  }).format(fecha)
}

function nombreArchivo(nit: string, producto?: string): string {
  const limpio = nit.replace(/\D/g, '') || 'cliente'
  return producto === 'smartparking' ? `smartparking-${limpio}.txt` : `dalmata-${limpio}.lic`
}

const NOMBRE_PRODUCTO: Record<Producto, string> = {
  dalmata: 'DalmatianCount MYR',
  smartparking: 'SmartParking',
}

/** Columna "Hasta": actualizaciones (Dalmata) o versión / vencimiento (SmartParking). */
function textoHasta(fila: LicenciaFila): string {
  if (fila.producto === 'smartparking') {
    const version = `v${fila.version_max ?? 1}.x`
    return fila.vence_el ? `${version} · vence ${fila.vence_el}` : `${version} · perpetua`
  }
  return fila.actualizaciones_hasta ?? ''
}

function descargarTexto(nombre: string, contenido: string) {
  const blob = new Blob([contenido], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = nombre
  enlace.click()
  URL.revokeObjectURL(url)
}

/** Portal interno: login, generar .lic y tabla de historial. */
export function PortalLicencias() {
  const configurado = supabaseConfiguradoEnCliente()
  const supabase = useMemo(() => (configurado ? crearClienteBrowser() : null), [configurado])
  const [cargandoSesion, setCargandoSesion] = useState(configurado)
  const [usuario, setUsuario] = useState<User | null>(null)
  const [email, setEmail] = useState('')
  const [clave, setClave] = useState('')
  const [errorAuth, setErrorAuth] = useState<string | null>(null)
  const [entrando, setEntrando] = useState(false)

  const [formulario, setFormulario] = useState<Formulario>(formularioVacio)
  const [generando, setGenerando] = useState(false)
  const [errorGenerar, setErrorGenerar] = useState<string | null>(null)
  const [licenciaReciente, setLicenciaReciente] = useState<{ contenido: string; nombreArchivo: string } | null>(null)
  const [copiado, setCopiado] = useState(false)

  const [filas, setFilas] = useState<LicenciaFila[]>([])
  const [cargandoTabla, setCargandoTabla] = useState(false)
  const [errorTabla, setErrorTabla] = useState<string | null>(null)
  const [filtro, setFiltro] = useState('')
  const esSmartParking = formulario.producto === 'smartparking'

  const aplicarSesion = useCallback((sesion: Session | null) => {
    setUsuario(sesion?.user ?? null)
  }, [])

  useEffect(() => {
    if (!supabase) {
      setCargandoSesion(false)
      return
    }
    let vivo = true
    supabase.auth.getSession().then(({ data }) => {
      if (!vivo) return
      aplicarSesion(data.session)
      setCargandoSesion(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_evento, sesion) => {
      aplicarSesion(sesion)
      setCargandoSesion(false)
    })
    return () => {
      vivo = false
      sub.subscription.unsubscribe()
    }
  }, [aplicarSesion, supabase])

  const cargarHistorial = useCallback(async () => {
    if (!supabase) return
    setCargandoTabla(true)
    setErrorTabla(null)
    const { data, error } = await supabase
      .from('licencias')
      .select(
        'id, creado_en, producto, nit, razon_social, equipo_id, cupo_usuarios, actualizaciones_hasta, version_max, vence_el, contenido_lic, estado',
      )
      .order('creado_en', { ascending: false })
      .limit(500)

    if (error) {
      setErrorTabla(
        'No se pudo cargar el historial. ¿Ya corriste la migración SQL y tienes sesión activa?',
      )
      setFilas([])
    } else {
      setFilas((data ?? []) as LicenciaFila[])
    }
    setCargandoTabla(false)
  }, [supabase])

  useEffect(() => {
    if (usuario) void cargarHistorial()
    else {
      setFilas([])
      setLicenciaReciente(null)
    }
  }, [usuario, cargarHistorial])

  async function iniciarSesion(evento: React.FormEvent) {
    evento.preventDefault()
    if (!supabase) return
    setEntrando(true)
    setErrorAuth(null)
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: clave,
    })
    if (error) {
      setErrorAuth('Correo o contraseña incorrectos. Pide a Aaron que te cree la cuenta en Supabase.')
    }
    setEntrando(false)
  }

  async function cerrarSesion() {
    if (!supabase) return
    await supabase.auth.signOut()
    setFormulario(formularioVacio)
    setLicenciaReciente(null)
  }

  async function generar(evento: React.FormEvent) {
    evento.preventDefault()
    setGenerando(true)
    setErrorGenerar(null)
    setCopiado(false)

    try {
      const respuesta = await fetch('/api/licencias/generar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          formulario.producto === 'smartparking'
            ? {
                producto: 'smartparking',
                machineId: formulario.equipo,
                nit: formulario.nit,
                razonSocial: formulario.razonSocial,
                email: formulario.email,
                equipos: Number(formulario.usuarios),
                versionMax: Number(formulario.versionMax),
                venceEl: formulario.venceEl,
              }
            : {
                producto: 'dalmata',
                equipo: formulario.equipo,
                nit: formulario.nit,
                razonSocial: formulario.razonSocial,
                usuarios: Number(formulario.usuarios),
                actualizacionesHasta: formulario.actualizacionesHasta,
              },
        ),
      })
      const cuerpo = (await respuesta.json()) as {
        ok: boolean
        error?: string
        contenido?: string
        nombreArchivo?: string
      }
      if (!respuesta.ok || !cuerpo.ok || !cuerpo.contenido || !cuerpo.nombreArchivo) {
        setErrorGenerar(cuerpo.error ?? 'No se pudo generar la licencia.')
      } else {
        setLicenciaReciente({ contenido: cuerpo.contenido, nombreArchivo: cuerpo.nombreArchivo })
        await cargarHistorial()
      }
    } catch {
      setErrorGenerar('Error de red al generar la licencia. Intenta de nuevo.')
    }
    setGenerando(false)
  }

  async function copiarLicencia(texto: string) {
    try {
      await navigator.clipboard.writeText(texto.trim())
      setCopiado(true)
      window.setTimeout(() => setCopiado(false), 2000)
    } catch {
      setErrorGenerar('No se pudo copiar. Usa Descargar o selecciona el texto a mano.')
    }
  }

  const filtradas = useMemo(() => {
    const q = filtro.trim().toLowerCase()
    if (!q) return filas
    return filas.filter((fila) => {
      const bolsa = [
        fila.producto ?? 'dalmata',
        fila.nit,
        fila.razon_social,
        fila.equipo_id,
        String(fila.cupo_usuarios),
        textoHasta(fila),
        fila.estado,
      ]
        .join(' ')
        .toLowerCase()
      return bolsa.includes(q)
    })
  }, [filas, filtro])

  if (!configurado) {
    return (
      <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-4 py-10">
        <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-6 text-sm text-amber-50">
          <h1 className="font-heading mb-2 text-xl text-white">Portal de licencias</h1>
          <p>
            Faltan variables públicas de Supabase en el host. Configura{' '}
            <code className="text-sky-200">NEXT_PUBLIC_SUPABASE_URL</code> y{' '}
            <code className="text-sky-200">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> (o{' '}
            <code className="text-sky-200">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>) y vuelve a desplegar.
          </p>
        </div>
      </main>
    )
  }

  if (cargandoSesion) {
    return (
      <main className="mx-auto flex min-h-screen max-w-5xl items-center justify-center px-4">
        <p className="text-texto-suave">Cargando portal…</p>
      </main>
    )
  }

  if (!usuario) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
        <div className="rounded-2xl border border-borde bg-tarjeta/80 p-6 shadow-lg shadow-black/20">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-xl bg-sky-500/15 text-sky-300">
              <KeyRound className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-medium tracking-wide text-sky-300 uppercase">DalmatianCount MYR · SmartParking</p>
              <h1 className="font-heading text-xl text-white">Portal de licencias</h1>
            </div>
          </div>
          <p className="mb-5 text-sm text-texto-suave">
            Entra con el correo que Aaron te creó en Supabase. Aquí emites el archivo <strong>.lic</strong> para el
            cliente (WhatsApp, correo o USB).
          </p>
          <form onSubmit={iniciarSesion} className="space-y-4">
            <label className="block text-sm">
              <span className="mb-1.5 block text-texto-suave">Correo</span>
              <input
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 text-texto outline-none ring-sky-500/40 focus:ring-2"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block text-texto-suave">Contraseña</span>
              <input
                type="password"
                autoComplete="current-password"
                required
                value={clave}
                onChange={(e) => setClave(e.target.value)}
                className="w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 text-texto outline-none ring-sky-500/40 focus:ring-2"
              />
            </label>
            {errorAuth && (
              <p className="rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200" role="alert">
                {errorAuth}
              </p>
            )}
            <button
              type="submit"
              disabled={entrando}
              className="w-full rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-400 disabled:opacity-60"
            >
              {entrando ? 'Entrando…' : 'Entrar'}
            </button>
          </form>
          <ol className="mt-6 space-y-1.5 text-xs text-texto-suave">
            <li>1. El cliente te envía el ID de equipo desde el programa.</li>
            <li>2. Generas la licencia aquí y la descargas o copias.</li>
            <li>3. Se la envías; él la carga en DalmatianCount MYR o en SmartParking.</li>
          </ol>
        </div>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 md:px-6 md:py-10">
      <header className="mb-8 flex flex-col gap-4 border-b border-borde pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-sky-300 uppercase">DalmatianCount MYR · SmartParking</p>
          <h1 className="font-heading text-2xl text-white md:text-3xl">Portal de licencias</h1>
          <p className="mt-1 text-sm text-texto-suave">
            Sesión: {usuario.email}. Genera el archivo <code className="text-sky-200">.lic</code> y guárdalo en el
            historial.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void cerrarSesion()}
          className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-borde px-3 py-2 text-sm text-slate-200 hover:bg-white/5"
        >
          <LogOut className="size-4" aria-hidden="true" />
          Cerrar sesión
        </button>
      </header>

      <section aria-labelledby="titulo-generar" className="mb-10">
        <h2 id="titulo-generar" className="font-heading text-lg text-white">
          Generar licencia
        </h2>
        <p className="mt-1 mb-5 max-w-2xl text-sm text-texto-suave">
          {esSmartParking
            ? 'SmartParking: pega el Machine ID que muestra el programa al activar (o déjalo vacío para no atar la licencia a un PC). Sin fecha de vencimiento la licencia es perpetua.'
            : 'Pega los datos del cliente. La licencia es perpetua; la fecha solo limita hasta cuándo puede instalar actualizaciones nuevas.'}
        </p>

        <form onSubmit={generar} className="grid gap-4 rounded-2xl border border-borde bg-tarjeta/60 p-4 md:grid-cols-2 md:p-6">
          <fieldset className="md:col-span-2">
            <legend className="mb-1.5 block text-sm text-texto-suave">Producto</legend>
            <div className="inline-flex rounded-lg border border-borde p-1" role="radiogroup">
              {(Object.keys(NOMBRE_PRODUCTO) as Producto[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  role="radio"
                  aria-checked={formulario.producto === p}
                  onClick={() => {
                    setFormulario((f) => ({ ...f, producto: p, equipo: '' }))
                    setLicenciaReciente(null)
                    setErrorGenerar(null)
                  }}
                  className={
                    formulario.producto === p
                      ? 'rounded-md bg-sky-500 px-3 py-1.5 text-sm font-semibold text-white'
                      : 'rounded-md px-3 py-1.5 text-sm text-slate-200 hover:bg-white/5'
                  }
                >
                  {NOMBRE_PRODUCTO[p]}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="block text-sm md:col-span-2">
            <span className="mb-1.5 block text-texto-suave">
              {esSmartParking ? 'Machine ID (opcional)' : 'ID del equipo'}
            </span>
            <input
              required={!esSmartParking}
              value={formulario.equipo}
              onChange={(e) => setFormulario((f) => ({ ...f, equipo: e.target.value }))}
              placeholder={
                esSmartParking ? '16 caracteres, p. ej. 3FA2C19B07D4E8A1' : 'Lo copia el cliente desde la pantalla de licencia'
              }
              maxLength={esSmartParking ? 16 : 128}
              className="w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 font-mono text-sm text-texto outline-none ring-sky-500/40 focus:ring-2"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1.5 block text-texto-suave">NIT</span>
            <input
              required
              value={formulario.nit}
              onChange={(e) => setFormulario((f) => ({ ...f, nit: e.target.value }))}
              placeholder="900123456"
              className="w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 text-texto outline-none ring-sky-500/40 focus:ring-2"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1.5 block text-texto-suave">{esSmartParking ? 'Equipos contratados' : 'Cupo de usuarios'}</span>
            <input
              required
              type="number"
              min={1}
              step={1}
              value={formulario.usuarios}
              onChange={(e) => setFormulario((f) => ({ ...f, usuarios: e.target.value }))}
              className="w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 text-texto outline-none ring-sky-500/40 focus:ring-2"
            />
          </label>
          <label className="block text-sm md:col-span-2">
            <span className="mb-1.5 block text-texto-suave">Razón social</span>
            <input
              required
              value={formulario.razonSocial}
              onChange={(e) => setFormulario((f) => ({ ...f, razonSocial: e.target.value }))}
              placeholder="Empresa Ejemplo S.A.S."
              className="w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 text-texto outline-none ring-sky-500/40 focus:ring-2"
            />
          </label>
          {esSmartParking ? (
            <>
              <label className="block text-sm">
                <span className="mb-1.5 block text-texto-suave">Correo del cliente (opcional)</span>
                <input
                  type="email"
                  value={formulario.email}
                  onChange={(e) => setFormulario((f) => ({ ...f, email: e.target.value }))}
                  placeholder="cliente@empresa.com"
                  className="w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 text-texto outline-none ring-sky-500/40 focus:ring-2"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block text-texto-suave">Versión máxima</span>
                <input
                  required
                  type="number"
                  min={1}
                  max={99}
                  step={1}
                  value={formulario.versionMax}
                  onChange={(e) => setFormulario((f) => ({ ...f, versionMax: e.target.value }))}
                  className="w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 text-texto outline-none ring-sky-500/40 focus:ring-2"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block text-texto-suave">Vence el (vacío = perpetua)</span>
                <input
                  type="date"
                  value={formulario.venceEl}
                  onChange={(e) => setFormulario((f) => ({ ...f, venceEl: e.target.value }))}
                  className="w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 text-texto outline-none ring-sky-500/40 focus:ring-2"
                />
              </label>
            </>
          ) : (
            <label className="block text-sm">
              <span className="mb-1.5 block text-texto-suave">Actualizaciones hasta</span>
              <input
                required
                type="date"
                value={formulario.actualizacionesHasta}
                onChange={(e) => setFormulario((f) => ({ ...f, actualizacionesHasta: e.target.value }))}
                className="w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 text-texto outline-none ring-sky-500/40 focus:ring-2"
              />
            </label>
          )}
          <div className="flex items-end">
            <button
              type="submit"
              disabled={generando}
              className="w-full rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-400 disabled:opacity-60"
            >
              {generando ? 'Generando…' : 'Generar licencia'}
            </button>
          </div>
        </form>

        {errorGenerar && (
          <p className="mt-4 rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200" role="alert">
            {errorGenerar}
          </p>
        )}

        {licenciaReciente && (
          <div className="mt-5 rounded-2xl border border-sky-400/30 bg-sky-500/10 p-4 md:p-5">
            <p className="mb-2 text-sm font-medium text-sky-100">
              {esSmartParking
                ? 'Licencia SmartParking lista: el cliente la pega en “Activar licencia”'
                : 'Licencia lista — envíasela al cliente'}
            </p>
            <textarea
              readOnly
              rows={4}
              value={licenciaReciente.contenido.trim()}
              className="mb-3 w-full rounded-lg border border-borde bg-fondo/80 px-3 py-2 font-mono text-xs text-slate-200"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void copiarLicencia(licenciaReciente.contenido)}
                className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm text-white hover:bg-white/15"
              >
                {copiado ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
                {copiado ? 'Copiado' : 'Copiar'}
              </button>
              <button
                type="button"
                onClick={() => descargarTexto(licenciaReciente.nombreArchivo, licenciaReciente.contenido)}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-3 py-2 text-sm font-semibold text-white hover:bg-sky-400"
              >
                <Download className="size-4" aria-hidden="true" />
                Descargar {licenciaReciente.nombreArchivo}
              </button>
            </div>
          </div>
        )}
      </section>

      <section aria-labelledby="titulo-historial">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="titulo-historial" className="font-heading text-lg text-white">
              Licencias emitidas
            </h2>
            <p className="text-sm text-texto-suave">Tabla tipo hoja de cálculo. Filtra por NIT, razón, equipo o estado.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="relative min-w-[12rem] flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-texto-suave" aria-hidden="true" />
              <input
                value={filtro}
                onChange={(e) => setFiltro(e.target.value)}
                placeholder="Buscar…"
                className="w-full rounded-lg border border-borde bg-tarjeta/60 py-2 pr-3 pl-9 text-sm text-texto outline-none ring-sky-500/40 focus:ring-2"
              />
            </label>
            <button
              type="button"
              onClick={() => void cargarHistorial()}
              className="inline-flex items-center gap-2 rounded-lg border border-borde px-3 py-2 text-sm text-slate-200 hover:bg-white/5"
            >
              <RefreshCw className={`size-4 ${cargandoTabla ? 'animate-spin' : ''}`} aria-hidden="true" />
              Actualizar
            </button>
          </div>
        </div>

        {errorTabla && (
          <p className="mb-3 rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-100" role="alert">
            {errorTabla}
          </p>
        )}

        <div className="overflow-x-auto rounded-xl border border-borde">
          <table className="min-w-full border-collapse text-left text-sm">
            <thead className="bg-white/5 text-xs tracking-wide text-texto-suave uppercase">
              <tr>
                <th className="border-b border-borde px-3 py-2.5 font-medium">Fecha</th>
                <th className="border-b border-borde px-3 py-2.5 font-medium">Producto</th>
                <th className="border-b border-borde px-3 py-2.5 font-medium">NIT</th>
                <th className="border-b border-borde px-3 py-2.5 font-medium">Razón social</th>
                <th className="border-b border-borde px-3 py-2.5 font-medium">Equipo</th>
                <th className="border-b border-borde px-3 py-2.5 font-medium">Cupo</th>
                <th className="border-b border-borde px-3 py-2.5 font-medium">Hasta</th>
                <th className="border-b border-borde px-3 py-2.5 font-medium">Estado</th>
                <th className="border-b border-borde px-3 py-2.5 font-medium">Archivo</th>
              </tr>
            </thead>
            <tbody>
              {filtradas.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-3 py-8 text-center text-texto-suave">
                    {cargandoTabla ? 'Cargando…' : 'Aún no hay licencias, o el filtro no encontró coincidencias.'}
                  </td>
                </tr>
              ) : (
                filtradas.map((fila) => (
                  <tr key={fila.id} className="odd:bg-transparent even:bg-white/[0.02] hover:bg-sky-500/5">
                    <td className="border-b border-borde/70 px-3 py-2 whitespace-nowrap text-texto-suave">
                      {formatearFecha(fila.creado_en)}
                    </td>
                    <td className="border-b border-borde/70 px-3 py-2 whitespace-nowrap">
                      {fila.producto === 'smartparking' ? 'SmartParking' : 'Dalmata'}
                    </td>
                    <td className="border-b border-borde/70 px-3 py-2 font-mono text-xs">{fila.nit}</td>
                    <td className="border-b border-borde/70 px-3 py-2">{fila.razon_social}</td>
                    <td className="border-b border-borde/70 px-3 py-2 font-mono text-xs break-all">{fila.equipo_id || 'Cualquier PC'}</td>
                    <td className="border-b border-borde/70 px-3 py-2 text-center">{fila.cupo_usuarios}</td>
                    <td className="border-b border-borde/70 px-3 py-2 whitespace-nowrap">{textoHasta(fila)}</td>
                    <td className="border-b border-borde/70 px-3 py-2">
                      <span
                        className={
                          fila.estado === 'activa'
                            ? 'rounded-md bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-200'
                            : 'rounded-md bg-rose-500/15 px-2 py-0.5 text-xs text-rose-200'
                        }
                      >
                        {fila.estado}
                      </span>
                    </td>
                    <td className="border-b border-borde/70 px-3 py-2">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          title="Copiar licencia"
                          onClick={() => void copiarLicencia(fila.contenido_lic)}
                          className="rounded-md border border-borde p-1.5 text-slate-200 hover:bg-white/5"
                        >
                          <Copy className="size-3.5" aria-hidden="true" />
                          <span className="sr-only">Copiar</span>
                        </button>
                        <button
                          type="button"
                          title="Descargar licencia"
                          onClick={() => descargarTexto(nombreArchivo(fila.nit, fila.producto), fila.contenido_lic)}
                          className="rounded-md border border-borde p-1.5 text-slate-200 hover:bg-white/5"
                        >
                          <Download className="size-3.5" aria-hidden="true" />
                          <span className="sr-only">Descargar</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  )
}
