import { useState, useEffect } from 'react'
import { Lectura, Lecturas } from '../../parcial2/Lectura'
import { fmt } from '../../parcial2/formato'
import {
  useAncho, useRecorrido, clamp, escala, marcas, Ejes, Flecha, Punta, ControlRecorrido, Deslizador,
} from '../graficos'
import {
  COL, MATERIALES, DT, T_HAB, T_EXT, E, A_OPACA, A_VENTANA, A_INTERIOR, Q_TOTAL, SENSIBILIDAD,
  Q_FASE, Q_ENFRIAR, Q_BALDE, M_TOTAL, KCAL, L_F_M20, Q_B_ENFRIAR, Q_B_FASE,
  ramas, rLadrillo, tVecinas, saltoLadrillo, estadoBalde, estadoBaldeB,
} from './datos'

/*
 * Visual del ejercicio 2 (paredes y balde). Qué muestra cada paso (índice base 0):
 *   0 equilibrio  escena: habitación, pared y balde; "¿y si la habitación no estuviera a 0 °C?"
 *   1 fourier     una capa con perfil lineal (sliders e y k) + circuito térmico con símbolos
 *   2 opaca       corte de la pared opaca con T(x) + circuito con la rama opaca
 *   3 ventana     corte de las dos ramas con T(x) y flechas de calor ∝ Q̇ + reparto área / calor
 *   4 vecinas     planta de la habitación + T_vecinas en función del área de ladrillo (slider)
 *   5 fase        diagrama de fases del agua: el estado final a −20 °C y 1 atm es sólido
 *   6 balde       T vs energía extraída, con el balde (proporción hielo / agua) y otro camino posible
 *   7 peliculas   switch conducción pura / con películas de aire: circuito, corte de la ventana, totales
 */
const MODOS = ['equilibrio', 'fourier', 'opaca', 'ventana', 'vecinas', 'fase', 'balde', 'peliculas']

const RAMAS = ramas()
const RAMAS_PEL = ramas({ peliculas: true })

// "−20" con signo menos tipográfico
const fT = (t, d = 1) => fmt(Math.abs(t) < 0.5 * 10 ** -d ? 0 : t, d).replace('-', '−')
// Resistencias con tres cifras significativas (0,250 / 0,050 / 0,00375 / 0,0125)
const fmtR = r => {
  let s = r.toPrecision(3)
  while (/\.\d{4,}$/.test(s) && s.endsWith('0')) s = s.slice(0, -1)
  return s.replace('.', ',')
}
const fW = q => (q >= 1000 ? fmt(q, 0) : q >= 100 ? fmt(q, 0) : fmt(q, 1))
const COLOR_CAPA = { aerogel: COL.aerogel, madera: COL.madera, vidrio: COL.vidrio, int: '#fff', ext: '#fff' }
const BORDE_CAPA = { aerogel: '#c9a227', madera: '#8d6e63', vidrio: '#4fa3c7', int: '#b0bec5', ext: '#b0bec5' }

// Grosor de las flechas y bandas de calor: proporcional a Q̇ con la misma escala en todos los pasos
const GROSOR_MAX = 26                       // px para 5400 W
const grosor = q => Math.max(1.2, (q / Q_TOTAL) * GROSOR_MAX)

// Texto con subíndice dentro de un SVG
function Sub({ b, s }) {
  return <>{b}<tspan fontSize="0.75em" dy="3">{s}</tspan><tspan dy="-3"> </tspan></>
}

// ═════════════════════════════════════════════════════════════════════════════
// Paso 1: la escena (habitación, pared, exterior, balde)
// ═════════════════════════════════════════════════════════════════════════════
function colorAmbiente(t) {
  if (t > 0) return `rgba(239,108,0,${0.05 + 0.025 * t})`
  if (t < 0) return `rgba(21,101,192,${0.05 - 0.02 * t})`
  return '#fbfbfd'
}

function Balde({ x, y, ancho = 84, alto = 70, mHielo, mAgua, T, cubos = true }) {
  // y = base del balde; el contenido llena el 85 %; el hielo (menos denso) arriba
  const sup = ancho, inf = ancho * 0.76
  const borde = (f) => (sup - inf) / 2 * f        // retranqueo a una altura relativa f (0 = arriba)
  const hC = alto * 0.85
  const fH = mHielo / (mHielo + mAgua)
  const yTop = y - hC, yAgua = yTop + hC * fH
  const xL = h => x - sup / 2 + borde(1 - (y - h) / alto) + 1.5
  const xR = h => x + sup / 2 - borde(1 - (y - h) / alto) - 1.5
  const tramo = (y0, y1) => `M${xL(y0)},${y0} L${xR(y0)},${y0} L${xR(y1)},${y1} L${xL(y1)},${y1} z`
  const frio = T < 0 ? clamp(-T / 20, 0, 1) : 0
  const colHielo = `rgb(${Math.round(227 - 40 * frio)},${Math.round(242 - 20 * frio)},253)`
  // cubos de hielo dibujados en la franja de hielo (si es fina, flotando)
  const nCubos = cubos && fH < 0.999 ? Math.max(2, Math.round(fH * 9)) : 0
  const cubosD = Array.from({ length: nCubos }, (_, i) => {
    const fila = Math.floor(i / 4), col = i % 4
    const ancho4 = (xR(yTop) - xL(yTop)) / 4
    return { x: xL(yTop) + ancho4 * col + 3 + (fila % 2) * 5, y: yTop + 2 + fila * 11 }
  }).filter(c => c.y + 9 < yAgua + 4)
  return (
    <g>
      {fH < 0.999 && <path d={tramo(yAgua, y - 1.5)} fill={COL.agua} opacity={0.75} />}
      {fH > 0.001 && <path d={tramo(yTop, yAgua)} fill={colHielo} />}
      {cubosD.map((c, i) => <rect key={i} x={c.x} y={c.y} width={10} height={9} rx={1.5} fill="#fff" stroke="#90caf9" />)}
      <path d={`M${x - sup / 2},${y - alto} L${x - inf / 2},${y} L${x + inf / 2},${y} L${x + sup / 2},${y - alto}`}
            fill="none" stroke="#546e7a" strokeWidth={2.5} strokeLinejoin="round" />
      <path d={`M${x - sup / 2 + 4},${y - alto - 2} Q${x},${y - alto - 30} ${x + sup / 2 - 4},${y - alto - 2}`}
            fill="none" stroke="#90a4ae" strokeWidth={1.5} />
    </g>
  )
}

function Termometro({ x, y0, y1, T, tMin = -25, tMax = 10 }) {
  const sy = escala([tMin, tMax], [y1, y0])
  const col = T > 0.05 ? COL.T : T < -0.05 ? COL.frio : '#455a64'
  return (
    <g>
      <rect x={x - 4} y={y0} width={8} height={y1 - y0} rx={4} fill="#fff" stroke="#90a4ae" />
      <rect x={x - 2} y={sy(T)} width={4} height={y1 - sy(T)} fill={col} />
      <circle cx={x} cy={y1 + 5} r={7} fill={col} stroke="#90a4ae" />
      <line x1={x + 5} x2={x + 10} y1={sy(0)} y2={sy(0)} stroke="#555" />
      <text x={x + 12} y={sy(0) + 4} className="ot-marca">0 °C</text>
    </g>
  )
}

function EscenaEquilibrio({ ancho, tHab }) {
  const w = ancho, h = Math.round(clamp(ancho * 0.56, 230, 290))
  const xe = Math.max(64, Math.round(w * 0.2)), xp = xe + 18
  const yV0 = h * 0.28, yV1 = h * 0.5
  const cx = (xp + w - 40) / 2, base = h - 18
  const fH = 0.25                                   // 0,5 kg de hielo sobre 2 kg
  const bw = Math.round(clamp(w * 0.19, 84, 120))   // ancho del balde
  const estado = tHab > 0 ? 'derrite' : tHab < 0 ? 'congela' : 'equilibrio'
  const flechas = [[-1, 0], [1, 0], [0, -1]]      // izquierda, derecha, arriba del balde
  const col = estado === 'derrite' ? COL.Q : COL.frio
  return (
    <svg className="ot-svg" width={w} height={h} role="img"
         aria-label="Corte de la habitación: exterior a −20 °C, pared con ventana y balde con hielo y agua">
      {/* exterior */}
      <rect x={0} y={0} width={xe} height={h} fill="#e3f2fd" />
      <text x={xe / 2} y={26} textAnchor="middle" className="ot-eje-titulo">Exterior</text>
      <text x={xe / 2} y={44} textAnchor="middle" className="ot-rotulo-w" fill={COL.frio}>−20 °C</text>
      {/* pared en corte: madera afuera, aerogel adentro; a la altura de la ventana, solo vidrio */}
      {[[0, yV0], [yV1, h]].map(([a, b]) => (
        <g key={a}>
          <rect x={xe} y={a} width={8} height={b - a} fill={COL.madera} />
          <rect x={xe + 8} y={a} width={10} height={b - a} fill={COL.aerogel} stroke="#e0c46c" strokeWidth={0.5} />
        </g>
      ))}
      <rect x={xe + 3} y={yV0} width={2.5} height={yV1 - yV0} fill="#4fa3c7" />
      <text x={xe + 24} y={(yV0 + yV1) / 2 + 4} className="ot-marca">ventana</text>
      {/* habitación */}
      <rect x={xp} y={0} width={w - xp} height={h} fill={colorAmbiente(tHab)} />
      <text x={w - 10} y={26} textAnchor="end" className="ot-eje-titulo">Habitación</text>
      <text x={w - 10} y={44} textAnchor="end" className="ot-rotulo-w"
            fill={tHab > 0 ? COL.T : tHab < 0 ? COL.frio : '#37474f'}>
        {tHab > 0 ? '+' : ''}{fT(tHab, 0)} °C
      </text>
      <Termometro x={w - 24} y0={62} y1={h - 36} T={tHab} />
      {/* balde */}
      <Balde x={cx} y={base} ancho={bw} alto={bw * 0.83} mHielo={fH} mAgua={1 - fH} T={0} />
      {estado !== 'equilibrio' && flechas.map(([dx, dy], i) => {
        const r0 = bw * 0.74, r1 = bw * 0.52, yc = base - bw * 0.45
        const a = { x: cx + dx * r0, y: yc + dy * (r0 - 6) }, b = { x: cx + dx * r1, y: yc + dy * (r1 - 2) }
        const [p, q] = estado === 'derrite' ? [a, b] : [b, a]
        return <Flecha key={i} x1={p.x} y1={p.y} x2={q.x} y2={q.y} color={col} ancho={2.5} />
      })}
      <text x={cx} y={base - bw * 1.3} textAnchor="middle" className="ot-rotulo-w"
            fill={estado === 'equilibrio' ? '#2e7d32' : col}>
        {estado === 'equilibrio' ? 'hielo + agua: equilibrio ✓' : estado === 'derrite' ? 'el hielo se derrite' : 'el agua se congela'}
      </text>
      {/* ΔT a través de la pared (arriba, lejos del balde) */}
      <line x1={xe / 2} x2={xp + 34} y1={64} y2={64} stroke="#555" strokeDasharray="3 3" />
      <Punta x={xe / 2 + 3} y={64} ang={Math.PI} color="#555" tam={0.8} />
      <Punta x={xp + 31} y={64} ang={0} color="#555" tam={0.8} />
      <text x={xp + 40} y={68} className="ot-rotulo-w" fill={COL.T}>
        ΔT = {fT(tHab - T_EXT, 0)} °C
      </text>
    </svg>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// Paso 2: una capa sola (Fourier) — perfil lineal y R = e/(k·A)
// ═════════════════════════════════════════════════════════════════════════════
const PRESETS = [
  { id: 'aerogel', e: 5, k: MATERIALES.aerogel.k },
  { id: 'madera', e: 4, k: MATERIALES.madera.k },
  { id: 'vidrio', e: 0.6, k: MATERIALES.vidrio.k },
  { id: 'ladrillo', e: 15, k: MATERIALES.ladrillo.k },
]

function Losa({ ancho, e, k, material }) {
  const w = ancho, h = 190
  const m = { l: 46, r: 16, t: 24, b: 30 }
  const sx = escala([-3, 16], [m.l, w - m.r])
  const sy = escala([-23, 3], [h - m.b, m.t])
  const fill = material ? COL[material] : '#e0e0e0'
  const pts = [[-3, 0], [0, 0], [e, -20], [16, -20]]
  return (
    <svg className="ot-svg" width={w} height={h} role="img"
         aria-label={`Perfil de temperatura en una capa de ${fmt(e, 1)} cm: lineal de 0 a −20 °C`}>
      <rect x={sx(-3)} y={m.t} width={sx(0) - sx(-3)} height={h - m.b - m.t} fill="#fff8e1" />
      <rect x={sx(e)} y={m.t} width={sx(16) - sx(e)} height={h - m.b - m.t} fill="#e3f2fd" />
      <rect x={sx(0)} y={m.t} width={sx(e) - sx(0)} height={h - m.b - m.t} fill={fill}
            stroke={material ? BORDE_CAPA[material] : '#9e9e9e'} />
      <Ejes w={w} h={h} m={m} sx={sx} sy={sy} xs={[0, 5, 10]} ys={[0, -10, -20]}
            tituloX="x [cm]" tituloY="T [°C]" fmtY={v => fT(v, 0)} />
      <path d={pts.map(([x, y], i) => `${i ? 'L' : 'M'}${sx(x)},${sy(y)}`).join('')}
            fill="none" stroke={COL.T} strokeWidth={2.8} strokeLinejoin="round" />
      <text x={sx(-1.5)} y={sy(0) - 6} textAnchor="middle" className="ot-marca">hab.</text>
      <text x={sx(15.5)} y={sy(-20) - 6} textAnchor="end" className="ot-marca">exterior</text>
      <text x={Math.min(sx(e) + 6, w - m.r - 90)} y={sy(-6)} className="ot-rotulo" fill="#444">
        espesor e = {fmt(e, 1)} cm
      </text>
    </svg>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// Circuito térmico equivalente: dos ramas en paralelo entre la habitación y el exterior
// ═════════════════════════════════════════════════════════════════════════════
function Circuito({ ancho, r, resaltar = null, simbolos = false }) {
  const w = ancho, h = simbolos ? 148 : 162
  const xL = 22, xR = w - 22, yT = 50, yB = 112
  const xa = xL + 54, xb = xR - 12
  const SIMB = { aerogel: ['R', 'a'], madera: ['R', 'm'], vidrio: ['R', 'v'] }
  const rama = (datos, y, id) => {
    const n = datos.capas.length, slot = (xb - xa) / n, rw = Math.min(48, slot - 14)
    const op = resaltar && resaltar !== id ? 0.25 : 1
    return (
      <g opacity={op}>
        {!simbolos && (
          <line x1={xL} x2={xR} y1={y} y2={y} stroke={COL.Q} strokeOpacity={0.28}
                strokeWidth={grosor(datos.q)} strokeLinecap="butt" />
        )}
        <line x1={xL} x2={xR} y1={y} y2={y} stroke="#37474f" strokeWidth={1.4} />
        {!simbolos && (
          <g>
            <Punta x={xL + 30} y={y} ang={0} color={COL.Q} tam={0.9} />
            <text x={xL + 8} y={y - 8} className="ot-rotulo" fill={COL.Q} fontWeight={700}>{fW(datos.q)} W</text>
          </g>
        )}
        {datos.capas.map((c, i) => {
          const cx = xa + slot * (i + 0.5)
          return (
            <g key={c.id}>
              <rect x={cx - rw / 2} y={y - 8} width={rw} height={16} rx={2}
                    fill={COLOR_CAPA[c.id]} stroke={BORDE_CAPA[c.id]} strokeWidth={1.4} />
              <text x={cx} y={y - 13} textAnchor="middle" className="ot-marca" fill="#37474f">{c.nombre}</text>
              <text x={cx} y={y + 21} textAnchor="middle" className="ot-marca" fill={COL.R}>
                {simbolos && SIMB[c.id] ? <Sub b={SIMB[c.id][0]} s={SIMB[c.id][1]} /> : fmtR(c.r)}
              </text>
            </g>
          )
        })}
      </g>
    )
  }
  return (
    <svg className="ot-svg" width={w} height={h} role="img" aria-label="Circuito térmico equivalente de la pared exterior">
      <text x={4} y={14} className="ot-eje-titulo">Habitación 0 °C</text>
      <text x={w - 4} y={14} textAnchor="end" className="ot-eje-titulo" fill={COL.frio}>Exterior −20 °C</text>
      {!simbolos && <text x={w - 4} y={h - 3} textAnchor="end" className="ot-marca">R en K/W · grosor de la banda ∝ Q̇</text>}
      {rama(r.opaca, yT, 'opaca')}
      {rama(r.ventana, yB, 'ventana')}
      {[xL, xR].map(x => (
        <g key={x}>
          <line x1={x} x2={x} y1={yT} y2={yB} stroke="#37474f" strokeWidth={2} />
          <circle cx={x} cy={(yT + yB) / 2} r={4.5} fill={x === xL ? COL.T : COL.frio} />
        </g>
      ))}
    </svg>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// Corte de la pared: T(x) a través de las capas de cada rama, con la flecha de calor ∝ Q̇
// ═════════════════════════════════════════════════════════════════════════════
const PEL_CM = 1.5            // espesor dibujado de cada película de aire (esquemático)

function PanelCorte({ w, y0, datos, titulo, x0cm, x1cm, rotulos, apagado }) {
  const m = { l: 46, r: 14 }
  const ph = 104, yp = y0 + 18
  const sx = escala([x0cm, x1cm], [m.l, w - m.r])
  const sy = escala([T_EXT, T_HAB], [yp + ph, yp])
  // posiciones en cm de cada capa (las películas se dibujan con PEL_CM)
  let x = 0
  const capas = []
  datos.capas.forEach(c => {
    if (c.id === 'int') { capas.push({ ...c, a: -PEL_CM, b: 0 }); return }
    const ancho = c.id === 'ext' ? PEL_CM : c.e * 100
    capas.push({ ...c, a: x, b: x + ancho }); x += ancho
  })
  const primera = capas[0].a, ultima = capas[capas.length - 1].b
  const pts = [[x0cm, T_HAB], [primera, T_HAB], ...capas.map(c => [c.b, c.T1]), [x1cm, T_EXT]]
  const g = grosor(datos.q), yF = yp + ph + 22
  const dentro = g > 15
  return (
    <g opacity={apagado ? 0.3 : 1}>
      <text x={4} y={y0 + 10} className="ot-grupo-svg">{titulo}</text>
      <rect x={sx(x0cm)} y={yp} width={sx(primera) - sx(x0cm)} height={ph} fill="#fff8e1" />
      <rect x={sx(ultima)} y={yp} width={sx(x1cm) - sx(ultima)} height={ph} fill="#e3f2fd" />
      {capas.map(c => (
        <rect key={c.id} x={sx(c.a)} y={yp} width={Math.max(1.5, sx(c.b) - sx(c.a))} height={ph}
              fill={c.pelicula ? 'url(#pd-pelicula)' : COLOR_CAPA[c.id]} stroke={BORDE_CAPA[c.id]} strokeWidth={0.8} />
      ))}
      {[T_HAB, -10, T_EXT].map(t => (
        <g key={t}>
          <line x1={m.l - 4} x2={m.l} y1={sy(t)} y2={sy(t)} stroke="#555" />
          <text x={m.l - 7} y={sy(t) + 4} textAnchor="end" className="ot-marca">{fT(t, 0)}{t === T_HAB ? ' °C' : ''}</text>
        </g>
      ))}
      <line x1={m.l} x2={m.l} y1={yp} y2={yp + ph} stroke="#555" />
      <path d={pts.map(([a, t], i) => `${i ? 'L' : 'M'}${sx(a).toFixed(1)},${sy(t).toFixed(1)}`).join('')}
            fill="none" stroke={COL.T} strokeWidth={2.6} strokeLinejoin="round" />
      {capas.slice(0, -1).map(c => (
        <circle key={c.id} cx={sx(c.b)} cy={sy(c.T1)} r={3.2} fill={COL.T} stroke="#fff" />
      ))}
      {rotulos.map((r, i) => (
        <text key={i} x={sx(r.x) + (r.dx ?? 0)} y={sy(r.t) + (r.dy ?? 0)} textAnchor={r.ancla ?? 'start'}
              className={r.fuerte ? 'ot-rotulo-w' : 'ot-rotulo'} fill={r.color ?? COL.T}>{r.txt}</text>
      ))}
      {/* flecha de calor ∝ Q̇ */}
      <line x1={m.l} x2={w - m.r - 12} y1={yF} y2={yF} stroke={COL.Q} strokeOpacity={0.8} strokeWidth={g} />
      <path d={`M${w - m.r - 13},${yF - Math.max(g * 0.8, 6)} L${w - m.r},${yF} L${w - m.r - 13},${yF + Math.max(g * 0.8, 6)} z`}
            fill={COL.Q} fillOpacity={0.8} />
      <text x={dentro ? m.l + 8 : w - m.r - 18} y={dentro ? yF + 4 : yF - 6} textAnchor={dentro ? 'start' : 'end'}
            className="ot-rotulo-w" fill={dentro ? '#fff' : COL.Q}>
        Q̇ = {fW(datos.q)} W
      </text>
    </g>
  )
}

function CortePared({ ancho, r, ramasVisibles = ['opaca', 'ventana'], apagar = null, peliculas = false }) {
  const w = ancho
  const x0cm = peliculas ? -3 : -2.5, x1cm = peliculas ? 12 : 11.5
  const alto1 = 18 + 104 + 40
  const paneles = ramasVisibles.map((id, i) => ({ id, y0: i * (alto1 + 6) }))
  const h = paneles.length * (alto1 + 6) + 16
  const op = r.opaca, ve = r.ventana
  const rot = {
    opaca: peliculas ? [] : [
      { x: E.aerogel * 100, t: op.capas[0].T1, dx: 6, dy: -6, txt: `${fT(op.capas[0].T1)} °C`, fuerte: true },
      { x: E.aerogel * 50, t: -3, ancla: 'middle', txt: `cae ${fT(op.capas[0].dT)} °C`, color: '#6d4c41' },
      { x: E.aerogel * 100 + E.madera * 50, t: -3, ancla: 'middle', txt: `cae ${fT(op.capas[1].dT)} °C`, color: '#6d4c41' },
    ],
    ventana: peliculas ? [
      { x: 0.6 + PEL_CM, t: -3.5, dx: 10, txt: `aire interior: cae ${fT(ve.capas[0].dT)} °C`, fuerte: true },
      { x: 0.6 + PEL_CM, t: -7.5, dx: 10, txt: `vidrio: cae solo ${fT(ve.capas[1].dT)} °C`, color: '#6d4c41' },
      { x: 0.6 + PEL_CM, t: -11.5, dx: 10, txt: `aire exterior: cae ${fT(ve.capas[2].dT)} °C`, color: '#6d4c41' },
    ] : [
      { x: 0.6, t: -9, dx: 8, txt: 'cae 20 °C en 6 mm', fuerte: true },
    ],
  }
  return (
    <svg className="ot-svg" width={w} height={h} role="img"
         aria-label="Corte de la pared: perfil de temperatura a través de las capas y flecha de calor de cada rama">
      <defs>
        <pattern id="pd-pelicula" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" fill="#f5f7fa" />
          <line x1="0" y1="0" x2="0" y2="6" stroke="#cfd8dc" strokeWidth="2" />
        </pattern>
      </defs>
      {paneles.map(p => (
        <PanelCorte key={p.id} w={w} y0={p.y0} datos={p.id === 'opaca' ? op : ve}
                    titulo={p.id === 'opaca'
                      ? `Pared opaca · ${A_OPACA} m² · aerogel 5 cm + madera 4 cm`
                      : `Ventana · ${A_VENTANA} m² · vidrio 6 mm`}
                    x0cm={x0cm} x1cm={x1cm} rotulos={rot[p.id]} apagado={apagar === p.id} />
      ))}
      <text x={w - 14} y={h - 2} textAnchor="end" className="ot-eje-titulo">
        espesores a escala{peliculas ? ' (películas: esquemáticas)' : ''}
      </text>
    </svg>
  )
}

// ── Barras de reparto (porcentajes) ──────────────────────────────────────────
function BarraPartes({ titulo, partes, pie }) {
  const tot = partes.reduce((t, p) => t + p.v, 0)
  return (
    <div className="ot-energia">
      {titulo && <div className="ot-energia-titulo">{titulo}</div>}
      <div className="ot-energia-barra" role="img"
           aria-label={partes.map(p => `${p.txt} ${fmt((100 * p.v) / tot, 1)} %`).join(', ')}>
        {partes.map(p => {
          const f = p.v / tot
          return (
            <div key={p.txt} style={{ width: `${f * 100}%`, background: p.color, color: p.oscuro ? '#263238' : '#fff' }}>
              {f > 0.2 && `${p.txt} ${fmt(f * 100, 1)} %`}
            </div>
          )
        })}
      </div>
      {pie && <div className="ot-energia-pie">{pie}</div>}
    </div>
  )
}

function RepartoAreaCalor({ r }) {
  const filas = [
    { titulo: 'Superficie (12 m²)', o: A_OPACA, v: A_VENTANA },
    { titulo: `Calor que se pierde (${fW(r.total)} W)`, o: r.opaca.q, v: r.ventana.q },
  ]
  return (
    <div className="ot-energia">
      {filas.map(f => {
        const t = f.o + f.v, po = f.o / t, pv = f.v / t
        return (
          <div key={f.titulo} className="pd-reparto-fila">
            <div className="pd-reparto-titulo">{f.titulo}</div>
            <div className="ot-energia-barra">
              <div style={{ width: `${po * 100}%`, background: COL.madera, color: '#3e2723' }}>
                {po > 0.2 && `pared ${fmt(po * 100, 1)} %`}
              </div>
              <div style={{ width: `${pv * 100}%`, background: '#4fa3c7' }}>
                {pv > 0.25 && `ventana ${fmt(pv * 100, 1)} %`}
              </div>
            </div>
            <div className="ot-energia-pie">
              <span style={{ color: '#6d4c41' }}>pared {fmt(po * 100, 1)} %</span>
              <span style={{ color: '#0277bd' }}>ventana {fmt(pv * 100, 1)} %</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// Paso 5: planta de la habitación y temperatura de las vecinas en función del área de ladrillo
// ═════════════════════════════════════════════════════════════════════════════
function Planta({ ancho, A }) {
  const w = ancho
  const lado = Math.round(clamp(w * 0.42, 120, 170))
  const h = lado + 124
  const x0 = (w - lado) / 2, y0 = 46, x1 = x0 + lado, y1 = y0 + lado
  const nParedes = clamp(Math.round(A / 12), 1, 3)
  const conTecho = A > 44
  // Área de cada pared activa (con techo: tres paredes de 12 m² y el resto es techo) y el calor que
  // entra por cada una, en proporción a su área (mismo ΔT y mismo ladrillo en todas)
  const aTecho = conTecho ? A - 36 : 0
  const aPared = conTecho ? 12 : A / nParedes
  const qPared = Q_TOTAL * aPared / A
  const qTecho = Q_TOTAL * aTecho / A
  const ym = (y0 + y1) / 2
  // paredes interiores: derecha, abajo, izquierda (en ese orden se van sumando)
  const paredes = [
    { id: 'der', a: [x1, y0], b: [x1, y1], flecha: [[x1 + 34, ym], [x1 + 6, ym]], txt: [x1 + 10, ym + 18, 'start'] },
    { id: 'aba', a: [x0, y1], b: [x1, y1], flecha: [[(x0 + x1) / 2, y1 + 34], [(x0 + x1) / 2, y1 + 6]], txt: [(x0 + x1) / 2 + 9, y1 + 30, 'start'] },
    { id: 'izq', a: [x0, y0], b: [x0, y1], flecha: [[x0 - 34, ym], [x0 - 6, ym]], txt: [x0 - 10, ym + 18, 'end'] },
  ]
  const tv = tVecinas(A)
  const xv0 = x0 + lado * 0.25, xv1 = x0 + lado * 0.75
  return (
    <svg className="ot-svg" width={w} height={h} role="img"
         aria-label={`Planta de la habitación: el calor entra por ${nParedes} pared(es) de ladrillo y sale por la pared exterior`}>
      <rect x={0} y={0} width={w} height={y0 - 6} fill="#e3f2fd" />
      <text x={8} y={16} className="ot-eje-titulo" fill={COL.frio}>Exterior −20 °C</text>
      <rect x={x0} y={y0} width={lado} height={lado} fill="#fbfbfd" />
      {/* vecinas */}
      <text x={x1 + 10} y={y0 + 18} className="ot-rotulo-w" fill={COL.T}>vecinas</text>
      <text x={x1 + 10} y={y0 + 32} className="ot-rotulo-w" fill={COL.T}>{fT(tv)} °C</text>
      {/* pared exterior con ventana */}
      <line x1={x0 - 5} x2={xv0} y1={y0} y2={y0} stroke={COL.madera} strokeWidth={9} />
      <line x1={xv1} x2={x1 + 5} y1={y0} y2={y0} stroke={COL.madera} strokeWidth={9} />
      <line x1={xv0} x2={xv1} y1={y0} y2={y0} stroke="#4fa3c7" strokeWidth={3} />
      <Flecha x1={(x0 + x1) / 2} y1={y0 + 30} x2={(x0 + x1) / 2} y2={y0 - 18} color={COL.Q} ancho={6} />
      <text x={(x0 + x1) / 2 + 10} y={16} className="ot-rotulo-w" fill={COL.Q}>{fmt(Q_TOTAL, 0)} W salen</text>
      <text x={(x0 + x1) / 2} y={y1 + 52} textAnchor="middle" className="ot-rotulo-w" fill={COL.Q}>
        Total: {fmt(Q_TOTAL, 0)} W entran por el ladrillo
      </text>
      {/* paredes interiores */}
      {paredes.map((p, i) => {
        const activa = i < nParedes
        return (
          <g key={p.id}>
            <line x1={p.a[0]} y1={p.a[1]} x2={p.b[0]} y2={p.b[1]}
                  stroke={activa ? COL.ladrillo : '#cfd8dc'} strokeWidth={activa ? 10 : 6}
                  strokeDasharray={activa ? undefined : '4 4'} />
            {activa && <Flecha x1={p.flecha[0][0]} y1={p.flecha[0][1]} x2={p.flecha[1][0]} y2={p.flecha[1][1]}
                               color={COL.Q} ancho={3} />}
            {activa && <text x={p.txt[0]} y={p.txt[1]} textAnchor={p.txt[2]} className="ot-rotulo-w" fill={COL.Q}>
              {fmt(qPared, 0)} W
            </text>}
          </g>
        )
      })}
      <text x={(x0 + x1) / 2} y={y0 + lado * 0.58} textAnchor="middle" className="ot-rotulo-w" fill="#37474f">0 °C</text>
      <text x={(x0 + x1) / 2} y={y0 + lado * 0.58 + 15} textAnchor="middle" className="ot-marca">4 m × 4 m</text>
      {conTecho && <text x={(x0 + x1) / 2} y={y0 + lado * 0.58 + 30} textAnchor="middle" className="ot-marca" fill={COL.T}>+ techo {fmt(aTecho, 0)} m²: {fmt(qTecho, 0)} W</text>}
      <text x={8} y={h - 3} className="ot-marca">
        ladrillo {nParedes === 1 ? '1 pared' : `${nParedes} paredes`} de {fmt(aPared, 0)} m²{conTecho ? ' + techo' : ''} · gris: adiabática
      </text>
    </svg>
  )
}

function GraficoVecinas({ ancho, A }) {
  const w = ancho, h = 200
  const m = { l: 44, r: 18, t: 22, b: 30 }
  const sx = escala([10, 60], [m.l, w - m.r])
  const sy = escala([0, 100], [h - m.b, m.t])
  const curva = Array.from({ length: 101 }, (_, j) => { const a = 12 + j * 0.48; return [a, tVecinas(a)] })
  const tv = tVecinas(A)
  return (
    <div className="ot-grafico">
      <div className="ot-grafico-titulo">Temperatura de las vecinas según el área de ladrillo</div>
      <svg className="ot-svg" width={w} height={h} role="img"
           aria-label={`T vecinas = 1012,5 / A. Con ${fmt(A, 0)} m² da ${fT(tv)} °C`}>
        <Ejes w={w} h={h} m={m} sx={sx} sy={sy} xs={[12, 24, 36, 48, 60]} ys={[0, 25, 50, 75, 100]}
              tituloX="A interior [m²]" tituloY="T [°C]" />
        <path d={curva.map(([a, t], i) => `${i ? 'L' : 'M'}${sx(a).toFixed(1)},${sy(t).toFixed(1)}`).join('')}
              fill="none" stroke={COL.T} strokeWidth={2.4} />
        {SENSIBILIDAD.map(s => (
          <g key={s.A}>
            <circle cx={sx(s.A)} cy={sy(tVecinas(s.A))} r={s.A === A_INTERIOR ? 5 : 3.5}
                    fill={s.A === A_INTERIOR ? '#fff' : COL.T} stroke={COL.T} strokeWidth={2} />
            <text x={sx(s.A) + 7} y={sy(tVecinas(s.A)) - 7} className="ot-rotulo" fill="#5d4037">{fT(tVecinas(s.A))}</text>
          </g>
        ))}
        <text x={sx(A_INTERIOR) - 5} y={h - m.b - 6} textAnchor="end" className="ot-marca" fill={COL.A}>hipótesis</text>
        <line x1={sx(A)} x2={sx(A)} y1={sy(tv)} y2={h - m.b} stroke={COL.A} strokeDasharray="3 3" />
        <line x1={m.l} x2={sx(A)} y1={sy(tv)} y2={sy(tv)} stroke={COL.T} strokeDasharray="3 3" />
        <circle cx={sx(A)} cy={sy(tv)} r={6} fill={COL.A} stroke="#fff" strokeWidth={2} />
      </svg>
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// Paso 6: diagrama de fases del agua (esquemático)
// ═════════════════════════════════════════════════════════════════════════════
function DiagramaFases({ ancho }) {
  const w = ancho, h = Math.round(clamp(ancho * 0.62, 230, 290))
  const m = { l: 40, r: 14, t: 18, b: 28 }
  const sx = escala([0, 1], [m.l, w - m.r]), sy = escala([0, 1], [h - m.b, m.t])
  const tp = [0.44, 0.27]                              // punto triple
  const fusion = [[0.44, 0.27], [0.40, 0.98]]          // pendiente negativa (anomalía del agua)
  const crit = [0.92, 0.82]
  const vap = `M${sx(tp[0])},${sy(tp[1])} Q${sx(0.76)},${sy(0.36)} ${sx(crit[0])},${sy(crit[1])}`
  const sub = `M${sx(0.04)},${sy(0.04)} Q${sx(0.3)},${sy(0.08)} ${sx(tp[0])},${sy(tp[1])}`
  const yAtm = 0.56
  const xFus = fusion[0][0] + (fusion[1][0] - fusion[0][0]) * (yAtm - fusion[0][1]) / (fusion[1][1] - fusion[0][1])
  const xFin = xFus - 0.24
  return (
    <svg className="ot-svg" width={w} height={h} role="img"
         aria-label="Diagrama de fases del agua: a 1 atm y −20 °C la fase estable es el sólido">
      <rect x={m.l} y={m.t} width={w - m.l - m.r} height={h - m.t - m.b} fill="#fff" stroke="#cfd8dc" />
      <path d={`M${sx(0)},${sy(1)} L${sx(fusion[1][0])},${sy(1)} L${sx(fusion[0][0])},${sy(fusion[0][1])} Q${sx(0.3)},${sy(0.08)} ${sx(0.04)},${sy(0.04)} L${sx(0)},${sy(0.04)} z`}
            fill="#e3f2fd" opacity={0.8} />
      <path d={sub} fill="none" stroke="#546e7a" strokeWidth={2} />
      <path d={vap} fill="none" stroke="#546e7a" strokeWidth={2} />
      <line x1={sx(fusion[0][0])} y1={sy(fusion[0][1])} x2={sx(fusion[1][0])} y2={sy(fusion[1][1])} stroke="#546e7a" strokeWidth={2} />
      <text x={sx(0.17)} y={sy(0.86)} textAnchor="middle" className="pd-fase">SÓLIDO</text>
      <text x={sx(0.64)} y={sy(0.72)} textAnchor="middle" className="pd-fase">LÍQUIDO</text>
      <text x={sx(0.8)} y={sy(0.06)} textAnchor="middle" className="pd-fase">VAPOR</text>
      {/* punto triple y crítico */}
      <circle cx={sx(tp[0])} cy={sy(tp[1])} r={3.5} fill="#37474f" />
      <text x={sx(tp[0]) + 7} y={sy(tp[1]) + 14} className="ot-marca">punto triple</text>
      <text x={sx(tp[0]) + 7} y={sy(tp[1]) + 27} className="ot-marca">0,01 °C · 611 Pa</text>
      <circle cx={sx(crit[0])} cy={sy(crit[1])} r={3.5} fill="#37474f" />
      <text x={sx(crit[0]) - 6} y={sy(crit[1]) - 8} textAnchor="end" className="ot-marca">punto crítico</text>
      {/* isobara de 1 atm y el camino del balde */}
      <line x1={m.l} x2={w - m.r} y1={sy(yAtm)} y2={sy(yAtm)} stroke="#90a4ae" strokeDasharray="4 4" />
      <text x={w - m.r - 4} y={sy(yAtm) - 5} textAnchor="end" className="ot-marca">1 atm</text>
      <line x1={sx(xFus) - 6} x2={sx(xFin) + 8} y1={sy(yAtm)} y2={sy(yAtm)} stroke={COL.frio} strokeWidth={3} />
      <Punta x={sx(xFin) + 8} y={sy(yAtm)} ang={Math.PI} color={COL.frio} />
      <circle cx={sx(xFus)} cy={sy(yAtm)} r={6} fill="#fff" stroke={COL.T} strokeWidth={3} />
      <circle cx={sx(xFin)} cy={sy(yAtm)} r={6} fill={COL.frio} stroke="#fff" strokeWidth={2} />
      <text x={sx(xFus) + 9} y={sy(yAtm) + 16} className="ot-rotulo-w" fill={COL.T}>0 °C</text>
      <text x={sx(xFus) + 9} y={sy(yAtm) + 30} className="ot-marca">hielo + agua</text>
      <text x={sx(xFin)} y={sy(yAtm) - 12} textAnchor="middle" className="ot-rotulo-w" fill={COL.frio}>−20 °C</text>
      <text x={sx(xFin)} y={sy(yAtm) + 20} textAnchor="middle" className="ot-marca">solo hielo</text>
      <text x={m.l - 6} y={m.t + 4} textAnchor="end" className="ot-eje-titulo">P</text>
      <text x={w - m.r} y={h - 8} textAnchor="end" className="ot-eje-titulo">T</text>
      <text x={m.l + 4} y={h - 8} className="ot-marca">esquemático, no a escala</text>
    </svg>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// Paso 7: T del balde en función de la energía extraída (y otro camino entre los mismos estados)
// ═════════════════════════════════════════════════════════════════════════════
const CAMINO_A = [[0, 0], [Q_FASE, 0], [Q_BALDE, T_EXT]]
const CAMINO_B = [[0, 0], [Q_B_ENFRIAR, T_EXT], [Q_BALDE, T_EXT]]

function CurvaEnfriamiento({ ancho, q, camino }) {
  const w = ancho, h = 210
  const m = { l: 44, r: 18, t: 26, b: 32 }
  const sx = escala([0, 620e3], [m.l, w - m.r])
  const sy = escala([-24, 4], [h - m.b, m.t])
  const d = pts => pts.map(([a, t], i) => `${i ? 'L' : 'M'}${sx(a).toFixed(1)},${sy(t).toFixed(1)}`).join('')
  const est = camino === 'B' ? estadoBaldeB(q) : estadoBalde(q)
  const activo = camino === 'B' ? CAMINO_B : CAMINO_A
  const otro = camino === 'B' ? CAMINO_A : CAMINO_B
  return (
    <div className="ot-grafico">
      <div className="ot-grafico-titulo">Temperatura del balde según la energía que se le extrae</div>
      <svg className="ot-svg" width={w} height={h} role="img"
           aria-label="Meseta a 0 °C hasta 501 kJ (solidificación) y después recta hasta −20 °C en 584,6 kJ">
        <Ejes w={w} h={h} m={m} sx={sx} sy={sy} xs={[0, 200e3, 400e3, 600e3]} ys={[0, -10, -20]}
              tituloX="Q extraído [kJ]" tituloY="T [°C]" fmtX={v => fmt(v / 1000, 0)} fmtY={v => fT(v, 0)} />
        {/* zona de cambio de fase */}
        {camino !== 'B' && (
          <rect x={sx(0)} y={m.t} width={sx(Q_FASE) - sx(0)} height={h - m.t - m.b} fill={COL.L} opacity={0.06} />
        )}
        {camino === 'B' && <path d={d(otro)} fill="none" stroke="#b0bec5" strokeWidth={2} strokeDasharray="5 4" />}
        <path d={d(activo)} fill="none" stroke={camino === 'B' ? '#6a1b9a' : COL.T} strokeWidth={2.8} strokeLinejoin="round" />
        {camino !== 'B' ? (
          <>
            <text x={sx(Q_FASE / 2)} y={sy(0) - 8} textAnchor="middle" className="ot-rotulo-w" fill={COL.L}>
              solidificación: {fmt(Q_FASE / 1000, 1)} kJ
            </text>
            <text x={sx(Q_FASE / 2)} y={sy(0) + 16} textAnchor="middle" className="ot-marca">T constante: no interviene c</text>
            <text x={sx(Q_FASE) - 6} y={sy(-13)} textAnchor="end" className="ot-rotulo-w" fill={COL.c}>
              hielo: {fmt(Q_ENFRIAR / 1000, 1)} kJ
            </text>
          </>
        ) : (
          <>
            <text x={sx(Q_B_ENFRIAR) + 8} y={sy(-20) - 8} className="ot-rotulo" fill="#6a1b9a">
              solidifica a −20 °C: {fmt(Q_B_FASE / 1000, 1)} kJ
            </text>
            <text x={sx(Q_B_ENFRIAR / 2) + 6} y={sy(-8)} className="ot-rotulo" fill="#6a1b9a">
              {fmt(Q_B_ENFRIAR / 1000, 1)} kJ
            </text>
          </>
        )}
        <line x1={sx(Q_BALDE)} x2={sx(Q_BALDE)} y1={sy(T_EXT)} y2={h - m.b} stroke="#90a4ae" strokeDasharray="3 3" />
        <text x={sx(Q_BALDE)} y={sy(T_EXT) + 16} textAnchor="end" className="ot-rotulo-w" fill="#37474f">584,6</text>
        <circle cx={sx(q)} cy={sy(est.T)} r={6} fill={COL.Q} stroke="#fff" strokeWidth={2} />
      </svg>
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// Paso 8: comparación conducción pura / con películas
// ═════════════════════════════════════════════════════════════════════════════
function ComparaTotales({ conPel }) {
  const filas = [
    { id: false, txt: 'Conducción pura', q: RAMAS.total },
    { id: true, txt: 'Con películas de aire', q: RAMAS_PEL.total },
  ]
  return (
    <div className="ot-energia">
      <div className="ot-energia-titulo">Pérdida total hacia el exterior (misma escala)</div>
      {filas.map(f => (
        <div key={f.txt} className={`pd-compara${f.id === conPel ? ' pd-compara--activa' : ''}`}>
          <span className="pd-compara-txt">{f.txt}</span>
          <div className="pd-compara-pista">
            <div style={{ width: `${(f.q / RAMAS.total) * 100}%` }} />
          </div>
          <span className="pd-compara-valor">{fmt(f.q, 0)} W</span>
        </div>
      ))}
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
export default function ParedesVisual({ paso }) {
  const [ref, ancho] = useAncho()
  const modo = MODOS[paso] ?? 'equilibrio'

  const [tHab, setTHab] = useState(0)
  const [losa, setLosa] = useState({ e: 5, k: MATERIALES.aerogel.k, material: 'aerogel' })
  const [kA, setKA] = useState(MATERIALES.aerogel.k)
  const [area, setArea] = useState(A_INTERIOR)
  const [camino, setCamino] = useState('A')
  const [conPel, setConPel] = useState(false)
  const { s, fijar, play, setPlay } = useRecorrido(modo === 'balde', 7)

  useEffect(() => {
    setTHab(0); setLosa({ e: 5, k: MATERIALES.aerogel.k, material: 'aerogel' }); setKA(MATERIALES.aerogel.k)
    setArea(A_INTERIOR); setCamino('A'); setConPel(false); fijar(0); setPlay(true)
  }, [paso])

  let contenido
  if (modo === 'equilibrio') {
    const txt = tHab > 0
      ? <>Con la habitación a {fT(tHab, 0)} °C entraría calor al balde y <strong>el hielo se derretiría</strong>: no estaría en equilibrio.</>
      : tHab < 0
        ? <>Con la habitación a {fT(tHab, 0)} °C saldría calor del balde y <strong>el agua se congelaría</strong>: tampoco habría equilibrio.</>
        : <>A presión atmosférica, hielo y agua <strong>solo coexisten a 0 °C</strong>. Si el balde está en equilibrio con la habitación, la habitación está a 0 °C y el salto a través de la pared es de 20 °C.</>
    contenido = (
      <>
        <div className="fs-controls ot-controles">
          <Deslizador etiqueta={`Si T_hab fuera ${tHab > 0 ? '+' : ''}${fT(tHab, 0)} °C`} valor={tHab} min={-8} max={8} paso={1}
                      onChange={setTHab} color={tHab > 0 ? COL.T : tHab < 0 ? COL.frio : '#455a64'} />
          <div className="ot-ayuda">Mové la temperatura de la habitación y mirá qué le pasaría al balde.</div>
        </div>
        <EscenaEquilibrio ancho={ancho} tHab={tHab} />
        <p className="ot-leyenda">{txt}</p>
        <Lecturas>
          <Lectura titulo="T habitación" valor="0 °C" color={COL.T} extra="la fija el balde" />
          <Lectura titulo="T exterior" valor="−20 °C" color={COL.frio} />
          <Lectura titulo="ΔT pared" valor={`${fmt(DT, 0)} °C = ${fmt(DT, 0)} K`} destacado />
        </Lecturas>
      </>
    )
  } else if (modo === 'fourier') {
    const R1 = (losa.e / 100) / losa.k, q1 = DT / R1
    contenido = (
      <>
        <div className="fs-controls ot-controles">
          <div className="p2-chips" role="group" aria-label="Material">
            {PRESETS.map(p => (
              <button key={p.id} className={`p2-chip${losa.material === p.id ? ' p2-chip--active' : ''}`}
                      onClick={() => setLosa({ e: p.e, k: p.k, material: p.id })}>
                {MATERIALES[p.id].nombre}
              </button>
            ))}
          </div>
          <Deslizador etiqueta={`e = ${fmt(losa.e, 1)} cm`} valor={losa.e} min={0.5} max={15} paso={0.1}
                      onChange={v => setLosa(l => ({ ...l, e: v, material: null }))} color={COL.e} />
          <Deslizador etiqueta={`k = ${fmt(losa.k, 3)} W/(m·K)`} valor={losa.k} min={0.01} max={1} paso={0.005}
                      onChange={v => setLosa(l => ({ ...l, k: v, material: null }))} color={COL.k} />
        </div>
        <Losa ancho={ancho} {...losa} />
        <Lecturas>
          <Lectura titulo="R = e/(k·A), A = 1 m²" valor={`${fmtR(R1)} K/W`} color={COL.R} />
          <Lectura titulo="Q̇ = ΔT/R" valor={`${fW(q1)} W`} color={COL.Q} extra="por cada m², con ΔT = 20 °C" />
        </Lecturas>
        <p className="ot-leyenda">
          En estado estacionario pasa el mismo Q̇ por todo el espesor, así que la pendiente es constante y
          el perfil es <strong>una recta</strong>. Más espesor o menos k: más R y menos calor.
          Mismo salto de 20 °C: 6 mm de vidrio dejan pasar 2667 W por m²; 5 cm de aerogel, 8 W.
        </p>
        <Circuito ancho={ancho} r={RAMAS} simbolos />
        <p className="ot-leyenda">
          Como en Ohm: ΔT hace de tensión, Q̇ de corriente y R de resistencia. Aerogel y madera están
          <strong> en serie</strong> (mismo Q̇, los ΔT se suman: R = R<sub>a</sub> + R<sub>m</sub>). La ventana está
          <strong> en paralelo</strong> con la pared (mismo ΔT, los Q̇ se suman).
        </p>
      </>
    )
  } else if (modo === 'opaca') {
    const op = RAMAS.opaca
    contenido = (
      <>
        <CortePared ancho={ancho} r={RAMAS} ramasVisibles={['opaca']} />
        <p className="ot-leyenda">
          Mismo Q̇ por las dos capas, así que cada una se lleva un salto proporcional a su R: el aerogel
          (R = 0,250) se lleva <strong>16,7 °C</strong> y la madera (R = 0,050) solo <strong>3,3 °C</strong>.
          El perfil es lineal dentro de cada capa, con distinta pendiente.
        </p>
        <Circuito ancho={ancho} r={RAMAS} resaltar="opaca" />
        <Lecturas>
          <Lectura titulo="R aerogel" valor={`${fmtR(op.capas[0].r)} K/W`} color={COL.R} />
          <Lectura titulo="R madera" valor={`${fmtR(op.capas[1].r)} K/W`} color={COL.R} />
          <Lectura titulo="R opaca (serie)" valor={`${fmtR(op.r)} K/W`} color={COL.R} />
          <Lectura titulo="Q̇ opaca" valor={`${fmt(op.q, 1)} W`} color={COL.Q} destacado />
        </Lecturas>
      </>
    )
  } else if (modo === 'ventana') {
    const r = ramas({ kAerogel: kA })
    const pv = r.ventana.q / r.total
    contenido = (
      <>
        <CortePared ancho={ancho} r={r} />
        <p className="ot-leyenda">
          Las flechas tienen grosor proporcional al calor. La ventana ocupa el 17 % de la pared y se lleva
          el <strong>{fmt(pv * 100, 1)} %</strong> del calor: su R es 80 veces menor (vidrio peor aislante
          y además 15 veces más fino).
        </p>
        <RepartoAreaCalor r={r} />
        <div className="fs-controls ot-controles">
          <Deslizador etiqueta={`k aerogel = ${fmt(kA, 3)}`} valor={kA} min={0.013} max={0.030} paso={0.001}
                      onChange={setKA} color={COL.k} />
          <div className="ot-ayuda">Rango de tabla 0,013 – 0,030 W/(m·K): el total casi no cambia.</div>
        </div>
        <Lecturas>
          <Lectura titulo="Q̇ ventana" valor={`${fmt(r.ventana.q, 1)} W`} color={COL.Q} />
          <Lectura titulo="Q̇ opaca" valor={`${fmt(r.opaca.q, 1)} W`} color={COL.Q} />
          <Lectura titulo="Q̇ total (paralelo)" valor={`${fmt(r.total, 0)} W`} color={COL.Q} destacado
                   extra={kA === MATERIALES.aerogel.k ? '≈ 5,4 kW' : `con k = 0,020: ${fmt(Q_TOTAL, 0)} W`} />
        </Lecturas>
      </>
    )
  } else if (modo === 'vecinas') {
    contenido = (
      <>
        <div className="fs-controls ot-controles">
          <Deslizador etiqueta={`A = ${fmt(area, 0)} m²`} valor={area} min={12} max={60} paso={1} onChange={setArea} color={COL.A} />
          <div className="ot-botones">
            {SENSIBILIDAD.map(s2 => (
              <button key={s2.A} className={`tab-btn${area === s2.A ? ' active' : ''}`} onClick={() => setArea(s2.A)}>
                {s2.A} m²
              </button>
            ))}
          </div>
        </div>
        <Planta ancho={ancho} A={area} />
        <GraficoVecinas ancho={ancho} A={area} />
        <p className="ot-leyenda">
          Estacionario: lo que entra por el ladrillo es lo que sale por la pared exterior, {fmt(Q_TOTAL, 0)} W.
          El enunciado no da el área de las paredes interiores; con menos área hace falta más salto para
          meter el mismo calor (T ∝ 1/A). Hipótesis: planta de 4 × 4, tres paredes de 12 m².
        </p>
        <Lecturas>
          <Lectura titulo="R ladrillo = e/(k·A)" valor={`${fmtR(rLadrillo(area))} K/W`} color={COL.R} />
          <Lectura titulo="ΔT ladrillo = Q̇·R" valor={`${fT(tVecinas(area))} °C`} color={COL.T} />
          <Lectura titulo="T vecinas" valor={`${fT(tVecinas(area))} °C`} color={COL.T} destacado
                   extra={area === A_INTERIOR ? 'hipótesis adoptada' : `con 36 m²: ${fT(tVecinas(A_INTERIOR))} °C`} />
        </Lecturas>
      </>
    )
  } else if (modo === 'fase') {
    contenido = (
      <>
        <DiagramaFases ancho={ancho} />
        <p className="ot-leyenda">
          Al apagarse la calefacción todo termina a −20 °C. A 1 atm, por debajo de 0 °C la única fase
          estable es el <strong>sólido</strong>: el estado final es todo hielo. La línea de fusión del agua
          se inclina hacia la izquierda (el hielo es menos denso que el agua líquida).
        </p>
        <Lecturas>
          <Lectura titulo="Estado inicial" valor="0 °C · 1 atm" color={COL.T} extra="0,5 kg hielo + 1,5 kg agua" />
          <Lectura titulo="Estado final" valor="−20 °C · 1 atm" color={COL.frio} extra={`${fmt(M_TOTAL, 1)} kg de hielo`} />
        </Lecturas>
      </>
    )
  } else if (modo === 'balde') {
    const q = s * Q_BALDE
    const est = camino === 'B' ? estadoBaldeB(q) : estadoBalde(q)
    const anchoBalde = 172
    contenido = (
      <>
        <div className="fs-controls ot-controles">
          <div className="ot-segmentado" role="group" aria-label="Camino">
            {[['A', 'Camino del ejercicio'], ['B', 'Otro camino']].map(([id, txt]) => (
              <button key={id} className={`tab-btn${camino === id ? ' active' : ''}`}
                      onClick={() => { setCamino(id); fijar(0); setPlay(true) }}>{txt}</button>
            ))}
          </div>
        </div>
        <ControlRecorrido s={s} fijar={fijar} play={play} setPlay={setPlay}
                          texto="Energía extraída al balde (de 0 a 584,6 kJ)" />
        <CurvaEnfriamiento ancho={ancho} q={q} camino={camino} />
        <div className="pd-fila-balde">
          <svg className="ot-svg" width={anchoBalde} height={140} role="img"
               aria-label={`Balde: ${fmt(est.mHielo, 2)} kg de hielo y ${fmt(est.mAgua, 2)} kg de agua a ${fT(est.T)} °C`}>
            <Balde x={62} y={128} ancho={96} alto={84} mHielo={est.mHielo} mAgua={est.mAgua} T={est.T} />
            <Termometro x={134} y0={30} y1={118} T={est.T} />
          </svg>
          <Lecturas>
            <Lectura titulo="Q extraído" valor={`${fmt(q / 1000, 1)} kJ`} color={COL.Q} />
            <Lectura titulo="T" valor={`${fT(est.T)} °C`} color={COL.T} />
            <Lectura titulo="hielo" valor={`${fmt(est.mHielo, 2)} kg`} color={COL.c} />
            <Lectura titulo="agua" valor={`${fmt(est.mAgua, 2)} kg`} color="#0288d1"
                     extra={est.fase === 'sobreenfriada' ? 'sobreenfriada' : undefined} />
          </Lecturas>
        </div>
        {camino === 'A' ? (
          <BarraPartes titulo="584,6 kJ ≈ 140 kcal: en qué se va"
                       partes={[
                         { txt: 'cambio de fase', v: Q_FASE, color: COL.L },
                         { txt: 'enfriar hielo', v: Q_ENFRIAR, color: COL.c },
                       ]}
                       pie={<>
                         <span style={{ color: COL.L }}>Q₁ = m·L<sub>f</sub> = {fmt(Q_FASE / 1000, 1)} kJ</span>
                         <span style={{ color: COL.c }}>Q₂ = m·c·ΔT = {fmt(Q_ENFRIAR / 1000, 1)} kJ</span>
                       </>} />
        ) : (
          <p className="ot-leyenda">
            Camino imaginario (en el gráfico, el del ejercicio queda punteado): el agua se enfría sin congelarse (sobreenfriada) hasta −20 °C, con c del agua
            líquida, y recién ahí solidifica, con un calor latente menor (L a −20 °C ≈ {fmt(L_F_M20 / 1000, 0)} kJ/kg).
            Las etapas cambian, pero el total es el mismo, <strong>584,6 kJ</strong>: los dos caminos van a presión
            constante entre los mismos estados, y ahí Q = ΔH, que es función de estado.
          </p>
        )}
        <Lecturas>
          <Lectura titulo="Total extraído" valor={`${fmt(Q_BALDE / 1000, 1)} kJ`} destacado color={COL.H}
                   extra={`≈ ${fmt(Q_BALDE / KCAL, 0)} kcal · = −ΔH del balde`} />
        </Lecturas>
      </>
    )
  } else if (modo === 'peliculas') {
    const r = conPel ? RAMAS_PEL : RAMAS
    contenido = (
      <>
        <div className="fs-controls ot-controles">
          <div className="ot-segmentado" role="group" aria-label="Modelo">
            {[[false, 'Conducción pura'], [true, 'Con películas de aire']].map(([v, txt]) => (
              <button key={txt} className={`tab-btn${conPel === v ? ' active' : ''}`} onClick={() => setConPel(v)}>{txt}</button>
            ))}
          </div>
          <div className="ot-ayuda">Películas: h<sub>int</sub> ≈ 8 W/(m²·K), h<sub>ext</sub> ≈ 25 W/(m²·K), R = 1/(h·A).</div>
        </div>
        <ComparaTotales conPel={conPel} />
        <Circuito ancho={ancho} r={r} />
        <CortePared ancho={ancho} r={r} ramasVisibles={['ventana']} peliculas={conPel} />
        <p className="ot-leyenda">
          {conPel
            ? <>La resistencia de la ventana pasa de 0,00375 a <strong>0,086 K/W</strong>: casi todo el salto queda en el
                aire quieto pegado al vidrio, y el vidrio en sí ya no importa. La pérdida cae a unos {fmt(RAMAS_PEL.total, 0)} W.</>
            : <>Sin películas, el aire tocaría el vidrio a 0 °C de un lado y a −20 °C del otro: los 20 °C caen en 6 mm
                y por la ventana salen 2667 W/m². Una ventana simple real pierde unos 115 W/m².</>}
        </p>
        <Lecturas>
          <Lectura titulo="Q̇ ventana por m²" valor={`${fmt(r.ventana.q / A_VENTANA, 0)} W/m²`} color={COL.Q} />
          <Lectura titulo="Q̇ total" valor={`${fmt(r.total, 0)} W`} color={COL.Q} destacado />
          <Lectura titulo="ΔT ladrillo (36 m²)" valor={`${fT(saltoLadrillo(r.total))} °C`} color={COL.T}
                   extra={conPel ? `${fT(saltoLadrillo(r.total, true))} °C con películas en el ladrillo` : 'punto (b)'} />
        </Lecturas>
      </>
    )
  }

  return <div className="ot-visual" ref={ref}>{contenido}</div>
}
