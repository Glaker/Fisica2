import { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { fmt } from '../parcial2/formato'
import './graficos.css'

/*
 * Piezas comunes de los visuales del Parcial 3 (ciclo Otto y paredes): los gráficos se dibujan en
 * SVG al ancho real del contenedor, con letra de tamaño fijo, así en pantallas angostas los rótulos
 * no se achican. Las clases llevan el prefijo ot- (ver graficos.css).
 */

const ANCHO_DEFECTO = 520

export const clamp = (x, a, b) => Math.min(Math.max(x, a), b)
// ── Ancho real del contenedor (los gráficos se dibujan en píxeles, con letra de tamaño fijo) ──
export function useAncho() {
  const ref = useRef(null)
  const [ancho, setAncho] = useState(ANCHO_DEFECTO)
  const avisado = useRef(false)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const medir = () => { if (el.clientWidth) setAncho(el.clientWidth) }
    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  // La primera medida real cambia el alto del visual: el stepper vuelve a medir sus pasos
  useEffect(() => {
    if (avisado.current || ancho === ANCHO_DEFECTO) return
    avisado.current = true
    const id = requestAnimationFrame(() => window.dispatchEvent(new Event('stp-remedir')))
    return () => cancelAnimationFrame(id)
  }, [ancho])
  return [ref, ancho]
}

// ── Recorrido animado: s va de 0 a 1 en `duracion` segundos, espera un momento y vuelve a 0 ──
export function useRecorrido(activo, duracion) {
  const [s, setS] = useState(0)
  const [play, setPlay] = useState(true)
  const sRef = useRef(0)
  const fijar = v => { const x = clamp(v, 0, 1); sRef.current = x; setS(x) }

  useEffect(() => {
    if (!activo || !play) return
    let id, previo = performance.now(), espera = 0
    const frame = ahora => {
      // El primer cuadro puede traer una marca de tiempo anterior a `previo`: dt nunca negativo
      const dt = clamp((ahora - previo) / 1000, 0, 0.1)
      previo = ahora
      let v = sRef.current
      if (v >= 1) {
        espera += dt
        if (espera > 0.9) { espera = 0; v = 0 }
      } else {
        v = Math.min(1, v + dt / duracion)
      }
      sRef.current = v
      setS(v)
      id = requestAnimationFrame(frame)
    }
    id = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(id)
  }, [activo, play, duracion])

  return { s, fijar, play, setPlay }
}

// ── Escalas y marcas ─────────────────────────────────────────────────────────
export const escala = ([d0, d1], [r0, r1]) => v => r0 + ((v - d0) * (r1 - r0)) / (d1 - d0)

export function pasoNice(rango, n) {
  const bruto = rango / n
  const pot = 10 ** Math.floor(Math.log10(bruto))
  return [1, 2, 2.5, 5, 10].map(m => m * pot).find(p => p >= bruto - 1e-12)
}

export function marcas(d0, d1, n) {
  const p = pasoNice(d1 - d0, n)
  const out = []
  for (let v = Math.ceil(d0 / p - 1e-9) * p; v <= d1 + 1e-9; v += p) out.push(Math.round(v / p) * p)
  return out
}

export const techo = v => { const p = pasoNice(v, 5); return Math.ceil(v / p) * p }

// Número con los decimales justos para una marca de eje (0,4 / 2,5 / 10)
export function fmtMarca(v) {
  for (let d = 0; d <= 2; d++) if (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-6) return fmt(v, d)
  return fmt(v, 2)
}

export const ruta = (pts, sx, sy, kx = 'V', ky = 'P') =>
  pts.map((q, j) => `${j ? 'L' : 'M'}${sx(q[kx]).toFixed(1)},${sy(q[ky]).toFixed(1)}`).join('')

// Ejes con grilla. m = márgenes; los títulos van arriba a la izquierda (y) y abajo a la derecha (x).
export function Ejes({ w, h, m, sx, sy, xs, ys, tituloX, tituloY, fmtX = fmtMarca, fmtY = fmtMarca }) {
  return (
    <g className="ot-ejes">
      {ys.map(v => (
        <g key={`y${v}`}>
          <line x1={m.l} x2={w - m.r} y1={sy(v)} y2={sy(v)} stroke="#e6e8f0" />
          <text x={m.l - 6} y={sy(v) + 4} textAnchor="end" className="ot-marca">{fmtY(v)}</text>
        </g>
      ))}
      {xs.map(v => (
        <g key={`x${v}`}>
          <line x1={sx(v)} x2={sx(v)} y1={m.t} y2={h - m.b} stroke="#eef0f5" />
          <text x={sx(v)} y={h - m.b + 15} textAnchor="middle" className="ot-marca">{fmtX(v)}</text>
        </g>
      ))}
      <line x1={m.l} x2={w - m.r} y1={h - m.b} y2={h - m.b} stroke="#555" />
      <line x1={m.l} x2={m.l} y1={m.t - 6} y2={h - m.b} stroke="#555" />
      <text x={m.l - 6} y={m.t - 10} className="ot-eje-titulo">{tituloY}</text>
      <text x={w - m.r} y={h - 4} textAnchor="end" className="ot-eje-titulo">{tituloX}</text>
    </g>
  )
}

// Punta de flecha centrada en (x, y), apuntando según el ángulo (radianes, coordenadas de pantalla)
export function Punta({ x, y, ang, color, tam = 1 }) {
  return (
    <path d="M-6,-4.5 L5,0 L-6,4.5 z" fill={color}
          transform={`translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${(ang * 180) / Math.PI}) scale(${tam})`} />
  )
}

// Flecha recta de (x1, y1) a (x2, y2)
export function Flecha({ x1, y1, x2, y2, color, ancho = 2 }) {
  const ang = Math.atan2(y2 - y1, x2 - x1)
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2 - 5 * Math.cos(ang)} y2={y2 - 5 * Math.sin(ang)} stroke={color} strokeWidth={ancho} />
      <Punta x={x2 - 3 * Math.cos(ang)} y={y2 - 3 * Math.sin(ang)} ang={ang} color={color} tam={0.9} />
    </g>
  )
}

// ── Controles comunes ────────────────────────────────────────────────────────
export function ControlRecorrido({ s, fijar, play, setPlay, texto }) {
  return (
    <div className="fs-controls ot-controles">
      <div className="fs-slider-row">
        <button className="tab-btn active ot-play" onClick={() => setPlay(p => !p)}>
          {play ? '❚❚ Pausa' : '▶ Play'}
        </button>
        <input type="range" min={0} max={1} step={0.002} value={s} className="fs-slider"
               aria-label={texto}
               onChange={ev => { setPlay(false); fijar(parseFloat(ev.target.value)) }} />
        <span className="ot-porcentaje">{Math.round(s * 100)} %</span>
      </div>
      <div className="ot-ayuda">{texto}</div>
    </div>
  )
}

export function Deslizador({ etiqueta, valor, min, max, paso, onChange, color }) {
  return (
    <div className="fs-slider-row ot-deslizador">
      <span className="fs-z-label" style={{ color }}>{etiqueta}</span>
      <input type="range" min={min} max={max} step={paso} value={valor} className="fs-slider"
             aria-label={etiqueta.split('=')[0]} style={{ accentColor: color }}
             onChange={ev => onChange(parseFloat(ev.target.value))} />
    </div>
  )
}

export function Grupo({ titulo, children }) {
  return (
    <div className="ot-grupo">
      <div className="ot-grupo-titulo">{titulo}</div>
      {children}
    </div>
  )
}
