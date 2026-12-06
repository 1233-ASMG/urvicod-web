'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

/** Si existe en localStorage, este dispositivo no se registra (tu PC y tu celular). */
export const CLAVE_NO_REGISTRAR = 'urvicod-no-registrar'

const CLAVE_VISITA = 'urvicod-visita'
const CADA_MS = 20_000
const INACTIVIDAD_MS = 30 * 60_000 // tras 30 min sin actividad cuenta como una visita nueva

type Visita = { id: string; ultima: number }

/** UUID v4. crypto.randomUUID no existe en navegadores viejos (Safari < 15.4), por eso el respaldo. */
function idAleatorio(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const b = crypto.getRandomValues(new Uint8Array(16))
  b[6] = (b[6] & 0x0f) | 0x40
  b[8] = (b[8] & 0x3f) | 0x80
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}

function noRegistrar(): boolean {
  try {
    return localStorage.getItem(CLAVE_NO_REGISTRAR) === '1'
  } catch {
    return true
  }
}

/** Devuelve la visita de esta pestaña (sessionStorage) y si es nueva. */
function visitaActual(): { visita: Visita; nueva: boolean } {
  const ahora = Date.now()
  try {
    const guardada = JSON.parse(sessionStorage.getItem(CLAVE_VISITA) ?? 'null') as Visita | null
    if (guardada && ahora - guardada.ultima < INACTIVIDAD_MS) {
      guardada.ultima = ahora
      sessionStorage.setItem(CLAVE_VISITA, JSON.stringify(guardada))
      return { visita: guardada, nueva: false }
    }
  } catch {
    // sessionStorage no disponible: se trata como visita nueva.
  }
  const visita = { id: idAleatorio(), ultima: ahora }
  try {
    sessionStorage.setItem(CLAVE_VISITA, JSON.stringify(visita))
  } catch {
    // ignorar
  }
  return { visita, nueva: true }
}

/** Nunca lanza: si algo falla, la visita simplemente no se cuenta y la página sigue igual. */
function enviar(cuerpo: Record<string, unknown>) {
  try {
    const datos = JSON.stringify(cuerpo)
    // sendBeacon sigue funcionando aunque se cierre la pestaña. text/plain: algunos Chrome antiguos
    // lanzan una excepción con application/json; el servidor lee el JSON igual.
    if (navigator.sendBeacon?.('/api/actividad', new Blob([datos], { type: 'text/plain' }))) return
    void fetch('/api/actividad', { method: 'POST', body: datos, keepalive: true }).catch(() => undefined)
  } catch {
    // ignorar
  }
}

/**
 * Registro de visitas del sitio público: avisa al servidor al entrar, al cambiar de página y
 * cada 20 s mientras la pestaña está visible (con eso se calcula cuánto duró la visita).
 * No usa cookies ni guarda nada del visitante en su navegador salvo un id aleatorio de la pestaña.
 */
export function RegistroActividad() {
  const ruta = usePathname()
  const idRef = useRef<string | null>(null)
  const ultimaRutaRef = useRef<string | null>(null)

  useEffect(() => {
    // La misma ruta dos veces seguidas (React en modo estricto, recargas del árbol) no suma página.
    if (noRegistrar() || ultimaRutaRef.current === ruta) return
    ultimaRutaRef.current = ruta
    const { visita, nueva } = visitaActual()
    idRef.current = visita.id
    if (nueva) {
      enviar({
        id: visita.id,
        tipo: 'inicio',
        ruta,
        idioma: navigator.language,
        pantalla: `${screen.width}x${screen.height}`,
        referente: document.referrer && !document.referrer.startsWith(location.origin) ? document.referrer : undefined,
      })
    } else {
      enviar({ id: visita.id, tipo: 'pagina', ruta })
    }
  }, [ruta])

  useEffect(() => {
    if (noRegistrar()) return
    const ping = () => {
      if (!idRef.current || document.visibilityState !== 'visible') return
      const { visita, nueva } = visitaActual()
      // Si la pestaña estuvo 30 min sin uso, la siguiente actividad ya es otra visita.
      if (nueva) {
        idRef.current = visita.id
        enviar({ id: visita.id, tipo: 'inicio', ruta: location.pathname, idioma: navigator.language, pantalla: `${screen.width}x${screen.height}` })
      } else {
        enviar({ id: visita.id, tipo: 'ping', ruta: location.pathname })
      }
    }
    const intervalo = window.setInterval(ping, CADA_MS)
    const alOcultar = () => {
      if (document.visibilityState === 'hidden' && idRef.current) {
        enviar({ id: idRef.current, tipo: 'ping', ruta: location.pathname })
      }
    }
    document.addEventListener('visibilitychange', alOcultar)
    return () => {
      window.clearInterval(intervalo)
      document.removeEventListener('visibilitychange', alOcultar)
    }
  }, [])

  return null
}
