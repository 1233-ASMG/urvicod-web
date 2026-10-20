/**
 * Logo URVICOD recreado en SVG vectorial (basado en el logo del prototipo:
 * chevrones de código `</>` en azul + píxeles ascendentes).
 * Al ser SVG se ve nítido en cualquier tamaño y sirve como base del favicon.
 * Nota de marca: el registro/verificación legal corresponde a la SIC (SIPI).
 */
export function MarcaLogo({ className = 'h-9 w-auto' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 56" className={className} role="img" aria-label="Logotipo de URVICOD">
      <defs>
        <linearGradient id="urvicod-derecha" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
      </defs>
      {/* Chevron izquierdo `<` */}
      <path d="M22 14 L6 30 L22 46" fill="none" stroke="#2563eb" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      {/* Chevron derecho `>` con degradado */}
      <path d="M36 14 L52 30 L36 46" fill="none" stroke="url(#urvicod-derecha)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      {/* Píxeles digitales ascendentes */}
      <g className="animar-pixel">
        <rect x="46" y="2" width="6" height="6" rx="1" fill="#38bdf8" />
        <rect x="55" y="9" width="5" height="5" rx="1" fill="#2563eb" />
        <rect x="40" y="10" width="4" height="4" rx="0.5" fill="#0ea5e9" />
      </g>
    </svg>
  )
}

/** Logo completo: símbolo + texto URVI (blanco) / COD (azul). */
export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <MarcaLogo />
      <span className="font-[family-name:var(--font-heading)] text-xl font-bold tracking-tight">
        URVI<span className="text-sky-400">COD</span>
      </span>
    </span>
  )
}
