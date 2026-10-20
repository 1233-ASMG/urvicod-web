'use client'

import { useState } from 'react'
import { Menu, MessageCircle, X } from 'lucide-react'
import { Logo } from '@/components/logo'
import { enlaceWhatsApp, navLinks } from '@/lib/site-config'

/** Encabezado fijo con navegación responsive (menú hamburguesa en móvil). */
export function EncabezadoSitio() {
  const [abierto, setAbierto] = useState(false)

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-[oklch(0.16_0.04_262/0.85)] backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-6">
        <a href="/" aria-label="URVICOD, ir al inicio" onClick={() => setAbierto(false)}>
          <Logo />
        </a>

        {/* Navegación de escritorio (solo pantallas anchas: en tablet se usa el menú hamburguesa para que nunca se desborde) */}
        <nav aria-label="Navegación principal" className="hidden items-center gap-5 xl:flex">
          {navLinks.map((enlace) => (
            <a key={enlace.href} href={enlace.href} className="text-sm text-slate-300 transition-colors hover:text-white">
              {enlace.label}
            </a>
          ))}
          <a
            href={enlaceWhatsApp('Hola URVICOD, quiero información sobre sus servicios.')}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-sky-500 px-4 py-2 text-sm font-semibold text-white transition-transform hover:scale-105"
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            WhatsApp
          </a>
        </nav>

        {/* Botón de menú móvil */}
        <button
          type="button"
          className="rounded-md p-2 text-slate-200 hover:bg-white/10 xl:hidden"
          aria-expanded={abierto}
          aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setAbierto((valor) => !valor)}
        >
          {abierto ? <X className="size-6" aria-hidden="true" /> : <Menu className="size-6" aria-hidden="true" />}
        </button>
      </div>

      {/* Panel de menú móvil */}
      {abierto && (
        <nav aria-label="Navegación móvil" className="border-t border-white/10 px-4 pt-2 pb-4 xl:hidden">
          {navLinks.map((enlace) => (
            <a
              key={enlace.href}
              href={enlace.href}
              onClick={() => setAbierto(false)}
              className="block rounded-lg px-3 py-2.5 text-sm text-slate-200 hover:bg-white/10"
            >
              {enlace.label}
            </a>
          ))}
          <a
            href={enlaceWhatsApp('Hola URVICOD, quiero información sobre sus servicios.')}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 flex items-center justify-center gap-2 rounded-full bg-sky-500 px-4 py-2.5 text-sm font-semibold text-white"
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            Hablar por WhatsApp
          </a>
        </nav>
      )}
    </header>
  )
}
