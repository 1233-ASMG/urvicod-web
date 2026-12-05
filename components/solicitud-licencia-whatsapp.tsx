'use client'

import { useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { enlaceWhatsApp } from '@/lib/site-config'

export type ProductoLicenciaPublica = 'dalmata' | 'smartparking'

type CamposDalmata = {
  equipo: string
  nit: string
  razonSocial: string
  usuarios: string
}

type CamposSmartParking = {
  nombre: string
  email: string
}

const vacioDalmata: CamposDalmata = {
  equipo: '',
  nit: '',
  razonSocial: '',
  usuarios: '3',
}

const vacioSmartParking: CamposSmartParking = {
  nombre: '',
  email: '',
}

const NOMBRE_PRODUCTO: Record<ProductoLicenciaPublica, string> = {
  dalmata: 'DalmatianCount MYR',
  smartparking: 'SmartParking',
}

type Props = {
  /**
   * Producto de la ficha. Por defecto DalmatianCount MYR (uso histórico).
   * SmartParking pide solo datos del cliente (nombre + email); versión y
   * vencimiento los configura el vendedor en el portal.
   */
  producto?: ProductoLicenciaPublica
}

/**
 * Formulario público en la ficha del producto.
 * Arma un mensaje completo y abre WhatsApp al vendedor (+57 313 385 8696).
 */
export function SolicitudLicenciaWhatsApp({ producto = 'dalmata' }: Props) {
  const [camposDalmata, setCamposDalmata] = useState<CamposDalmata>(vacioDalmata)
  const [camposSmart, setCamposSmart] = useState<CamposSmartParking>(vacioSmartParking)
  const [error, setError] = useState('')
  const [abierto, setAbierto] = useState(false)

  const actualizarDalmata = (clave: keyof CamposDalmata) => (evento: React.ChangeEvent<HTMLInputElement>) => {
    setCamposDalmata((previo) => ({ ...previo, [clave]: evento.target.value }))
  }

  const actualizarSmart = (clave: keyof CamposSmartParking) => (evento: React.ChangeEvent<HTMLInputElement>) => {
    setCamposSmart((previo) => ({ ...previo, [clave]: evento.target.value }))
  }

  const enviar = (evento: React.FormEvent) => {
    evento.preventDefault()

    if (producto === 'smartparking') {
      const nombre = camposSmart.nombre.trim()
      const email = camposSmart.email.trim().toLowerCase()

      if (!nombre || !email) {
        setError('Completa nombre y correo para armar el mensaje de licencia.')
        return
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError('Escribe un correo válido.')
        return
      }

      setError('')
      const mensaje = [
        'Hola URVICOD, quiero solicitar una licencia de SmartParking.',
        '',
        `Nombre / negocio: ${nombre}`,
        `Email: ${email}`,
      ].join('\n')

      window.open(enlaceWhatsApp(mensaje), '_blank', 'noopener,noreferrer')
      return
    }

    const equipo = camposDalmata.equipo.trim()
    const nit = camposDalmata.nit.trim()
    const razonSocial = camposDalmata.razonSocial.trim()
    const usuarios = camposDalmata.usuarios.trim()

    if (!equipo || !nit || !razonSocial || !usuarios) {
      setError('Completa todos los campos para armar el mensaje de licencia.')
      return
    }
    const cupo = Number(usuarios)
    if (!Number.isFinite(cupo) || cupo < 1) {
      setError('El cupo de usuarios debe ser un número entero de al menos 1.')
      return
    }

    setError('')
    const mensaje = [
      'Hola URVICOD, quiero solicitar una licencia de DalmatianCount MYR.',
      '',
      `ID de equipo: ${equipo}`,
      `NIT: ${nit}`,
      `Razón social: ${razonSocial}`,
      `Cupo de usuarios: ${Math.floor(cupo)}`,
    ].join('\n')

    window.open(enlaceWhatsApp(mensaje), '_blank', 'noopener,noreferrer')
  }

  const claseCampo =
    'w-full rounded-lg border border-white/15 bg-[oklch(0.16_0.04_262)] px-3 py-2.5 text-sm text-texto outline-none ring-sky-500/40 placeholder:text-slate-500 focus:ring-2'

  const tituloProducto = NOMBRE_PRODUCTO[producto]

  return (
    <div className="flex w-full flex-col gap-3">
      {!abierto ? (
        <button
          type="button"
          onClick={() => setAbierto(true)}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-white/10 sm:w-auto"
        >
          Solicitar licencia
          <MessageCircle className="size-4" aria-hidden="true" />
        </button>
      ) : (
        <form
          onSubmit={enviar}
          className="flex w-full max-w-xl flex-col gap-3 rounded-2xl border border-white/15 bg-black/20 p-4 md:p-5"
          aria-labelledby={`titulo-solicitud-licencia-${producto}`}
        >
          <div>
            <h4 id={`titulo-solicitud-licencia-${producto}`} className="text-sm font-semibold text-white">
              Solicitar licencia por WhatsApp
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              {producto === 'smartparking'
                ? `Datos de ${tituloProducto} para el vendedor; versión y vencimiento se configuran al emitir la licencia.`
                : 'Completa los datos; se abre un chat con el mensaje listo para el vendedor.'}
            </p>
          </div>

          {producto === 'smartparking' ? (
            <>
              <label className="block text-xs">
                <span className="mb-1.5 block text-slate-400">Nombre / negocio</span>
                <input
                  required
                  value={camposSmart.nombre}
                  onChange={actualizarSmart('nombre')}
                  placeholder="Parqueadero Ejemplo"
                  className={claseCampo}
                />
              </label>
              <label className="block text-xs">
                <span className="mb-1.5 block text-slate-400">Correo</span>
                <input
                  required
                  type="email"
                  value={camposSmart.email}
                  onChange={actualizarSmart('email')}
                  placeholder="cliente@empresa.com"
                  className={claseCampo}
                />
              </label>
            </>
          ) : (
            <>
              <label className="block text-xs">
                <span className="mb-1.5 block text-slate-400">ID de equipo</span>
                <input
                  required
                  value={camposDalmata.equipo}
                  onChange={actualizarDalmata('equipo')}
                  placeholder="Lo muestra el programa en la pantalla de licencia"
                  className={`${claseCampo} font-mono`}
                />
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs">
                  <span className="mb-1.5 block text-slate-400">NIT</span>
                  <input
                    required
                    value={camposDalmata.nit}
                    onChange={actualizarDalmata('nit')}
                    placeholder="900123456"
                    className={claseCampo}
                  />
                </label>
                <label className="block text-xs">
                  <span className="mb-1.5 block text-slate-400">Cupo de usuarios</span>
                  <input
                    required
                    type="number"
                    min={1}
                    step={1}
                    value={camposDalmata.usuarios}
                    onChange={actualizarDalmata('usuarios')}
                    className={claseCampo}
                  />
                </label>
              </div>

              <label className="block text-xs">
                <span className="mb-1.5 block text-slate-400">Razón social</span>
                <input
                  required
                  value={camposDalmata.razonSocial}
                  onChange={actualizarDalmata('razonSocial')}
                  placeholder="Empresa Ejemplo S.A.S."
                  className={claseCampo}
                />
              </label>
            </>
          )}

          {error ? (
            <p className="rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs text-red-200" role="alert">
              {error}
            </p>
          ) : null}

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-sky-500 px-4 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-105"
            >
              Enviar por WhatsApp
              <MessageCircle className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                setAbierto(false)
                setError('')
              }}
              className="inline-flex items-center justify-center rounded-full border border-white/20 px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-white/10"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
