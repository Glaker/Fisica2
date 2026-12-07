import { useState, useEffect } from 'react'
import { Lectura, Lecturas } from '../../parcial2/Lectura'
import { fmt, fmtSigno } from '../../parcial2/formato'
import {
  useAncho, useRecorrido, clamp, escala, marcas, techo, ruta, Ejes, Punta, Flecha,
  ControlRecorrido, Deslizador, Grupo,
} from '../graficos'
import {
  COL, CICLO, ETAPAS, GAMMA, P1, P3, R_COMP, R_LIMITE, T1, T_MAX_EJ, CV, CP, NR, N_MOL,
  ciclo, cicloConTmax, etaOtto, esAdiabatica, muestras, puntoEn,
} from './datos'

/*
 * Visual del ciclo Otto. Qué muestra cada paso (índice base 0):
 *   0 estados     — ciclo completo, estado 1 resaltado, tabla de estados con lo que da el enunciado
 *   1 gamma       — adiabática contra isoterma desde el estado 1
 *   2-4 etapa     — 1→2, 2→3, 3→4: punto que recorre la etapa, área = trabajo, lecturas en vivo
 *   5 balance     — ΔU, Q y W de cada etapa (barras), con el punto recorriendo el ciclo
 *   6 ciclo       — área encerrada = W neto, acumulados desde el estado 1
 *   7 rendimiento — sliders de r y P₃: el ciclo cambia, η solo depende de r; gráfico η(r)
 *   8 carnot      — plano T–S con el rectángulo de Carnot, η(r) con la cota del 60 %
 */
const MODOS = ['estados', 'gamma', 'etapa', 'etapa', 'etapa', 'balance', 'ciclo', 'rendimiento', 'carnot']
const ETAPA_DEL_PASO = { 2: 0, 3: 1, 4: 2 }

const K_EJ = P3 / CICLO.estados[1].P          // P₃/P₂ del ejercicio ≈ 1,575
const K_ALT = 5                               // lectura alternativa del enunciado: P₃ = 5·P₂
const V_MAX = 1.6                             // m³: tope del eje V

const kJ = (x, d = 1) => `${fmtSigno(x / 1000, d)} kJ`
const colorEtapa = k => (esAdiabatica(k) ? COL.adiab : COL.Q)

// ═════════════════════════════════════════════════════════════════════════════
// Diagrama P–V
// ═════════════════════════════════════════════════════════════════════════════
/*
 * c          — ciclo a dibujar (ver ciclo() en datos.js)
 * cRef       — ciclo de referencia en gris (el del ejercicio, cuando se exploran otros)
 * activa     — etapa resaltada (0 a 3) o null; las demás se atenúan
 * punto      — { P, V } del punto que recorre el ciclo, o null
 * sombra     — 'etapa': área bajo la etapa activa hasta el punto (trabajo); 'ciclo': área encerrada
 * etiquetas  — rótulos de las etapas (tipo, Q) y flechas de calor en las isocóricas
 * resaltar   — índice de un estado a destacar con un anillo
 * comparar   — paso de γ: adiabática e isoterma desde el estado 1, con el resto atenuado
 * isotermas  — temperaturas [K] a dibujar como P = nRT/V
 * invertido  — ciclo recorrido al revés (bomba de calor)
 */
function DiagramaPV({
  ancho, alto, c, cRef, activa = null, punto, sombra, etiquetas = false, resaltar = null,
  comparar = false, isotermas = [], invertido = false,
}) {
  const w = ancho, h = alto
  const m = { l: 44, r: 10, t: 24, b: 34 }
  const yMax = techo(Math.max(c.estados[2].P, cRef?.estados[2].P ?? 0) * 1.12)
  const sx = escala([0, V_MAX], [m.l, w - m.r])
  const sy = escala([0, yMax], [h - m.b, m.t])
  const xs = marcas(0, V_MAX, w < 400 ? 4 : 8)
  const ys = marcas(0, yMax, h < 280 ? 4 : 6)

  const curvas = ETAPAS.map((_, k) => muestras(c, k, esAdiabatica(k) ? 64 : 1))
  const opacidad = k => (comparar ? 0.22 : activa == null || activa === k ? 1 : 0.25)
  const [e1, e2, e3, e4] = c.estados

  // Área bajo la etapa activa hasta el punto (solo adiabáticas: en las isocóricas no hay área)
  let areaEtapa = null
  if (sombra === 'etapa' && activa != null && punto && esAdiabatica(activa)) {
    const ini = c.estados[ETAPAS[activa].de]
    const pts = curvas[activa].filter(q => Math.abs(q.V - ini.V) <= Math.abs(punto.V - ini.V) + 1e-9)
    pts.push(punto)
    const d = `M${sx(ini.V)},${sy(0)}` + ruta(pts, sx, sy).replace(/^M/, 'L') + `L${sx(punto.V)},${sy(0)}Z`
    const negativo = punto.V < ini.V
    areaEtapa = { d, negativo }
  }

  // Rótulo del trabajo neto dentro del ciclo, solo si entra
  let rotuloW = null
  if (sombra === 'ciclo') {
    const vLab = e2.V + 0.3 * (e1.V - e2.V)   // a la izquierda de las flechas de sentido
    const pAbajo = e1.P * (e1.V / vLab) ** (5 / 3), pArriba = e3.P * (e3.V / vLab) ** (5 / 3)
    const pm = (pAbajo + pArriba) / 2
    const vIzq = e1.V * (e1.P / pm) ** 0.6, vDer = e2.V * (e3.P / pm) ** 0.6
    if (sy(pAbajo) - sy(pArriba) >= 32 && sx(vDer) - sx(vIzq) >= 58) {
      rotuloW = { x: sx((vIzq + vDer) / 2), y: sy(pm) }
    }
  }

  // Flecha de sentido en la mitad de cada etapa
  const flechaSentido = k => {
    const a = puntoEn(c, k, invertido ? 0.53 : 0.47), b = puntoEn(c, k, invertido ? 0.47 : 0.53)
    const mid = puntoEn(c, k, 0.5)
    const ang = Math.atan2(sy(b.P) - sy(a.P), sx(b.V) - sx(a.V))
    return <Punta key={`f${k}`} x={sx(mid.V)} y={sy(mid.P)} ang={ang} color={colorEtapa(k)}
                  tam={activa === k ? 1.35 : 1} />
  }

  // Rótulos de los estados: 1 y 2 abajo a la izquierda, 3 arriba, 4 a la izquierda (adentro del ciclo).
  // Sin rótulos de etapa (modo compacto) el 1 y el 4 van a la derecha.
  const posEstado = etiquetas || comparar
    ? [[-9, 15, 'end'], [-9, 15, 'end'], [0, -9, 'middle'], [-9, 4, 'end']]
    : [[8, 14, 'start'], [-9, 15, 'end'], [0, -9, 'middle'], [8, -5, 'start']]

  return (
    <svg width={w} height={h} className="ot-svg" role="img"
         aria-label="Ciclo Otto en el plano presión-volumen">
      <defs>
        <pattern id="ot-rayado" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="7" height="7" fill={COL.W} fillOpacity="0.06" />
          <line x1="0" y1="0" x2="0" y2="7" stroke={COL.W} strokeWidth="2.2" strokeOpacity="0.55" />
        </pattern>
      </defs>

      <Ejes w={w} h={h} m={m} sx={sx} sy={sy} xs={xs} ys={ys} tituloX="V [m³]" tituloY="P [atm]" />

      {/* Isotermas */}
      {isotermas.map(T => {
        const vMin = Math.max((NR * T) / (yMax * 101325), 0.05)
        const pts = Array.from({ length: 50 }, (_, j) => {
          const V = vMin + ((V_MAX - vMin) * j) / 49
          return { V, P: (NR * T) / V / 101325 }
        })
        const fin = pts[pts.length - 1]
        return (
          <g key={`iso${T}`}>
            <path d={ruta(pts, sx, sy)} fill="none" stroke={COL.T} strokeWidth={1.4} strokeDasharray="5 4" opacity={0.8} />
            <text x={sx(fin.V) - 2} y={sy(fin.P) - 6} textAnchor="end" className="ot-rotulo" fill={COL.T}>{T} K</text>
          </g>
        )
      })}

      {/* Ciclo de referencia (el del ejercicio) */}
      {cRef && (
        <path d={ETAPAS.map((_, k) => ruta(muestras(cRef, k, esAdiabatica(k) ? 48 : 1), sx, sy)).join('')}
              fill="none" stroke="#9aa0b4" strokeWidth={1.3} strokeDasharray="4 3" />
      )}

      {/* Áreas de trabajo */}
      {sombra === 'ciclo' && (
        <path d={curvas.map((pts, k) => ruta(pts, sx, sy).replace(/^M/, k ? 'L' : 'M')).join('') + 'Z'}
              fill={invertido ? 'url(#ot-rayado)' : COL.W} fillOpacity={invertido ? 1 : 0.17} />
      )}
      {areaEtapa && (
        <path d={areaEtapa.d} fill={areaEtapa.negativo ? 'url(#ot-rayado)' : COL.W}
              fillOpacity={areaEtapa.negativo ? 1 : 0.2} />
      )}

      {/* Etapas */}
      {curvas.map((pts, k) => (
        <path key={k} d={ruta(pts, sx, sy)} fill="none" stroke={colorEtapa(k)}
              strokeWidth={activa === k ? 4 : 2.5} strokeLinejoin="round" opacity={opacidad(k)} />
      ))}
      {!comparar && ETAPAS.map((_, k) => <g key={k} opacity={opacidad(k)}>{flechaSentido(k)}</g>)}

      {/* Paso de γ: adiabática contra isoterma desde el estado 1 */}
      {comparar && <ComparacionGamma c={c} sx={sx} sy={sy} />}

      {/* Rótulos de las etapas */}
      {etiquetas && <RotulosEtapas c={c} sx={sx} sy={sy} opacidad={opacidad} invertido={invertido} />}

      {rotuloW && (
        <text x={rotuloW.x} y={rotuloW.y - 3} textAnchor="middle" className="ot-rotulo-w" fill={COL.W}>
          <tspan>W</tspan><tspan fontSize="9" dy="3">neto</tspan>
          <tspan x={rotuloW.x} dy="11">{fmt(c.wNeto / 1000, 1)} kJ</tspan>
        </text>
      )}

      {/* Estados */}
      {c.estados.map((e, i) => {
        if (comparar && i > 0) return null
        const [dx, dy, anchor] = posEstado[i]
        return (
          <g key={`e${i}`}>
            {resaltar === i && (
              <circle cx={sx(e.V)} cy={sy(e.P)} r={11} fill="none" stroke={COL.T} strokeWidth={2.5}
                      className="ot-pulso" />
            )}
            <circle cx={sx(e.V)} cy={sy(e.P)} r={3.8} fill="#222" />
            <text x={sx(e.V) + dx} y={sy(e.P) + dy} textAnchor={anchor} className="ot-estado">{i + 1}</text>
          </g>
        )
      })}

      {/* Punto que recorre el ciclo, con guías a los ejes */}
      {punto && (
        <g>
          <line x1={sx(punto.V)} y1={sy(punto.P)} x2={sx(punto.V)} y2={sy(0)} stroke="#9aa0b4" strokeDasharray="2 3" />
          <line x1={sx(punto.V)} y1={sy(punto.P)} x2={m.l} y2={sy(punto.P)} stroke="#9aa0b4" strokeDasharray="2 3" />
          <circle cx={sx(punto.V)} cy={sy(punto.P)} r={6.5} fill={activa != null ? colorEtapa(activa) : '#222'}
                  stroke="#fff" strokeWidth={2.2} />
        </g>
      )}

      {/* Sentido del ciclo: horario (motor) o antihorario (bomba de calor) */}
      {sombra === 'ciclo' && (
        <text x={w - m.r} y={m.t - 10} textAnchor="end" className="ot-rotulo" fill="#555">
          {invertido ? '↺ antihorario: bomba de calor' : '↻ horario: motor'}
        </text>
      )}
    </svg>
  )
}

// Rótulos de las cuatro etapas, ubicados donde no hay curvas:
//   1→2 abajo a la izquierda de su curva · 3→4 arriba a la derecha · isocóricas hacia afuera, con
//   la flecha del calor (entra en 2→3, sale en 4→1; al revés si el ciclo está invertido)
function RotulosEtapas({ c, sx, sy, opacidad, invertido }) {
  const [e1, e2, e3, e4] = c.estados
  const p12 = puntoEn(c, 0, 0.6), p34 = puntoEn(c, 2, 0.35)
  const x2 = sx(e2.V), y23 = sy((e2.P + e3.P) / 2)
  const x1 = sx(e1.V), y41 = sy((e4.P + e1.P) / 2)
  const entra23 = !invertido
  return (
    <g className="ot-rotulo">
      <g opacity={opacidad(0)} fill={COL.adiab}>
        <text x={sx(p12.V) - 4} y={sy(p12.P) + 17} textAnchor="end" fontWeight="700">1→2 adiabática</text>
        <text x={sx(p12.V) - 4} y={sy(p12.P) + 30} textAnchor="end">Q = 0</text>
      </g>
      <g opacity={opacidad(2)} fill={COL.adiab}>
        <text x={sx(p34.V) + 6} y={sy(p34.P) - 21} fontWeight="700">3→4 adiabática</text>
        <text x={sx(p34.V) + 6} y={sy(p34.P) - 8}>Q = 0</text>
      </g>
      <g opacity={opacidad(1)} fill={COL.Q}>
        <text x={x2 - 6} y={y23 - 16} textAnchor="end" fontWeight="700">2→3</text>
        <text x={x2 - 6} y={y23 - 4} textAnchor="end">isocórica</text>
        {entra23
          ? <Flecha x1={x2 - 30} y1={y23 + 6} x2={x2 - 3} y2={y23 + 6} color={COL.Q} />
          : <Flecha x1={x2 - 3} y1={y23 + 6} x2={x2 - 30} y2={y23 + 6} color={COL.Q} />}
        <text x={x2 - 6} y={y23 + 21} textAnchor="end" fontWeight="700">{entra23 ? 'Q > 0' : 'Q < 0'}</text>
      </g>
      <g opacity={opacidad(3)} fill={COL.Q}>
        <text x={x1 + 8} y={sy(e4.P) - 20} fontWeight="700">4→1</text>
        <text x={x1 + 8} y={sy(e4.P) - 8}>isocórica</text>
        {entra23
          ? <Flecha x1={x1 + 3} y1={y41} x2={x1 + 28} y2={y41} color={COL.Q} />
          : <Flecha x1={x1 + 28} y1={y41} x2={x1 + 3} y2={y41} color={COL.Q} />}
        <text x={x1 + 32} y={y41 + 4} fontWeight="700">{entra23 ? 'Q < 0' : 'Q > 0'}</text>
      </g>
    </g>
  )
}

// Paso de γ: desde el estado 1, comprimir a V₂ por una adiabática (P ∝ V^−γ) o por una isoterma (P ∝ 1/V)
function ComparacionGamma({ c, sx, sy }) {
  const [e1, e2] = c.estados
  const iso = Array.from({ length: 40 }, (_, j) => {
    const V = e1.V + ((e2.V - e1.V) * j) / 39
    return { V, P: (e1.P * e1.V) / V }
  })
  const pIso = (e1.P * e1.V) / e2.V
  const xFin = sx(e2.V)
  return (
    <g>
      <path d={ruta(iso, sx, sy)} fill="none" stroke={COL.T} strokeWidth={2.8} strokeDasharray="7 4" />
      <path d={ruta(muestras(c, 0, 64), sx, sy)} fill="none" stroke={COL.adiab} strokeWidth={3.4} />
      <line x1={xFin} x2={xFin} y1={sy(pIso)} y2={sy(e2.P)} stroke="#777" strokeDasharray="2 3" />
      <circle cx={xFin} cy={sy(e2.P)} r={4.5} fill={COL.adiab} />
      <circle cx={xFin} cy={sy(pIso)} r={4.5} fill={COL.T} />
      <g className="ot-rotulo" fontWeight="700">
        <text x={xFin - 9} y={sy(e2.P) - 2} textAnchor="end" fill={COL.adiab}>adiabática</text>
        <text x={xFin - 9} y={sy(e2.P) + 11} textAnchor="end" fill={COL.adiab}>{fmt(e2.P, 2)} atm · {fmt(e2.T, 0)} K</text>
        <text x={xFin - 9} y={sy(pIso) + 2} textAnchor="end" fill={COL.T}>isoterma</text>
        <text x={xFin - 9} y={sy(pIso) + 15} textAnchor="end" fill={COL.T}>{fmt(pIso, 0)} atm · {T1} K</text>
      </g>
      <Flecha x1={sx(e1.V) - 6} y1={sy(0) - 10} x2={sx(e2.V) + 6} y2={sy(0) - 10} color="#666" ancho={1.5} />
      <text x={(sx(e1.V) + sx(e2.V)) / 2} y={sy(0) - 15} textAnchor="middle" className="ot-rotulo" fill="#555">
        V se reduce a la mitad
      </text>
    </g>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// Diagrama T–S (paso de Carnot y entropía)
// ═════════════════════════════════════════════════════════════════════════════
function DiagramaTS({ ancho, alto, c, invertido }) {
  const w = ancho, h = alto
  const m = { l: 44, r: 10, t: 24, b: 34 }
  const S_MIN = -0.3, S_MAX = 2.6                      // kJ/K
  const sx = escala([S_MIN, S_MAX], [m.l, w - m.r])
  const sy = escala([0, 1800], [h - m.b, m.t])
  const xs = marcas(S_MIN, S_MAX, w < 400 ? 3 : 6)
  const ys = marcas(0, 1800, 4)

  const [e1, e2, e3, e4] = c.estados
  const dS = c.dS / 1000
  const NCVk = (1.5 * NR) / 1000
  const curva = (t0, desde, hasta) => Array.from({ length: 41 }, (_, j) => {
    const S = desde + ((hasta - desde) * j) / 40
    return { S, T: t0 * Math.exp(S / NCVk) }
  })
  const tramos = [
    [{ S: 0, T: e1.T }, { S: 0, T: e2.T }],
    curva(e2.T, 0, dS),
    [{ S: dS, T: e3.T }, { S: dS, T: e4.T }],
    curva(e1.T, dS, 0),
  ]
  const r = pts => ruta(pts, sx, sy, 'S', 'T')
  const yBr = sy(320)

  const flecha = k => {
    const pts = tramos[k]
    const n = pts.length
    const i0 = Math.floor((n - 1) / 2)
    let a = pts[i0], b = pts[Math.min(i0 + 1, n - 1)]
    if (n === 2) { a = { S: pts[0].S, T: (pts[0].T + pts[1].T) / 2 }; b = { S: a.S, T: a.T + (pts[1].T - pts[0].T) * 0.01 } }
    if (invertido) [a, b] = [b, a]
    const ang = Math.atan2(sy(b.T) - sy(a.T), sx(b.S) - sx(a.S))
    return <Punta key={k} x={sx((a.S + b.S) / 2)} y={sy((a.T + b.T) / 2)} ang={ang} color={colorEtapa(k)} />
  }
  const m23 = tramos[1][20], m41 = tramos[3][20]

  return (
    <svg width={w} height={h} className="ot-svg" role="img"
         aria-label="Ciclo Otto en el plano temperatura-entropía, dentro del rectángulo de Carnot">
      <Ejes w={w} h={h} m={m} sx={sx} sy={sy} xs={xs} ys={ys} tituloX="S − S₁ [kJ/K]" tituloY="T [K]" />

      {/* Focos de Carnot */}
      {[T1, T_MAX_EJ].map(T => (
        <g key={T}>
          <line x1={m.l} x2={w - m.r} y1={sy(T)} y2={sy(T)} stroke={COL.carnot} strokeDasharray="2 4" opacity={0.6} />
          <text x={w - m.r - 2} y={sy(T) - 5} textAnchor="end" className="ot-rotulo" fill={COL.carnot}>{T} K</text>
        </g>
      ))}
      <rect x={sx(0)} y={sy(T_MAX_EJ)} width={sx(dS) - sx(0)} height={sy(T1) - sy(T_MAX_EJ)}
            fill="none" stroke={COL.carnot} strokeWidth={1.8} strokeDasharray="6 4" />
      <text x={sx(0)} y={sy(T_MAX_EJ) - 6} className="ot-rotulo" fill={COL.carnot} fontWeight="700">
        Carnot entre 600 K y 1500 K
      </text>

      {/* Ciclo Otto */}
      <path d={tramos.map((p, k) => r(p).replace(/^M/, k ? 'L' : 'M')).join('') + 'Z'}
            fill={COL.W} fillOpacity={0.18} />
      {tramos.map((p, k) => (
        <path key={k} d={r(p)} fill="none" stroke={colorEtapa(k)} strokeWidth={2.8} strokeLinejoin="round" />
      ))}
      {tramos.map((_, k) => flecha(k))}

      {/* Calor: entra o sale en las isocóricas (si el ciclo es muy angosto, no entra el rótulo) */}
      {sx(dS) - sx(0) > 70 && <>
      <text x={sx(m23.S) - 7} y={sy(m23.T) - 7} textAnchor="end" className="ot-rotulo" fill={COL.Q} fontWeight="700">
        {invertido ? 'Q sale' : 'Q entra'}
      </text>
      <text x={sx(m41.S) + 7} y={sy(m41.T) + 15} className="ot-rotulo" fill={COL.Q} fontWeight="700">
        {invertido ? 'Q entra' : 'Q sale'}
      </text>
      </>}

      {/* ΔS₂₃ = −ΔS₄₁: mismo ancho */}
      <line x1={sx(0)} x2={sx(0)} y1={sy(T1)} y2={yBr} stroke="#999" strokeDasharray="2 3" />
      <line x1={sx(dS)} x2={sx(dS)} y1={sy(e4.T)} y2={yBr} stroke="#999" strokeDasharray="2 3" />
      {sx(dS) - sx(0) > 14 && (
        <>
          <Flecha x1={(sx(0) + sx(dS)) / 2} y1={yBr} x2={sx(dS)} y2={yBr} color={COL.S} ancho={1.6} />
          <Flecha x1={(sx(0) + sx(dS)) / 2} y1={yBr} x2={sx(0)} y2={yBr} color={COL.S} ancho={1.6} />
        </>
      )}
      <text x={(sx(0) + sx(dS)) / 2} y={yBr + 16} textAnchor="middle" className="ot-rotulo" fill={COL.S} fontWeight="700">
        ΔS₂₃ = −ΔS₄₁ = {fmt(dS, 2)} kJ/K
      </text>

      {/* Estados */}
      {[[-8, 14, 'end'], [-8, 4, 'end'], [8, 14, 'start'], [8, 5, 'start']].map(([dx, dy, anchor], i) => {
        const S = i < 2 ? 0 : dS, T = c.estados[i].T
        return (
          <g key={i}>
            <circle cx={sx(S)} cy={sy(T)} r={3.8} fill="#222" />
            <text x={sx(S) + dx} y={sy(T) + dy} textAnchor={anchor} className="ot-estado">{i + 1}</text>
          </g>
        )
      })}
    </svg>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// Rendimiento en función de r (para γ = 5/3), con la cota de Carnot
// ═════════════════════════════════════════════════════════════════════════════
const CURVA_ETA = Array.from({ length: 141 }, (_, j) => { const r = 1 + j * 0.05; return { r, e: etaOtto(r) } })

// Cota de Carnot de los ciclos con el mismo k = P₃/P₂: T₃ = k·T₂ = k·T₁·r^(γ−1) ⇒ η_C(r) = 1 − r^(1−γ)/k
const curvaCarnotK = k => CURVA_ETA.map(({ r }) => ({ r, e: 1 - r ** (1 - GAMMA) / k }))

/*
 * etaC + textoC: Carnot como línea horizontal (ciclo con focos fijos).
 * kCarnot: en lugar de la línea, curva de la cota de Carnot de los ciclos con el mismo P₃/P₂.
 */
function GraficoEta({ ancho, r, etaC, textoC, banda, kCarnot }) {
  const w = ancho, h = Math.round(clamp(ancho * 0.42, 170, 215))
  const m = { l: 40, r: 10, t: 24, b: 34 }
  const sx = escala([1, 8], [m.l, w - m.r])
  const sy = escala([0, 1], [h - m.b, m.t])
  const xs = marcas(1, 8, w < 400 ? 4 : 7)
  const ys = [0, 0.2, 0.4, 0.6, 0.8, 1]
  const eta = etaOtto(r)
  const lejosDel2 = Math.abs(r - R_COMP) > 0.35

  return (
    <div className="ot-grafico">
      <div className="ot-grafico-titulo">Rendimiento del Otto según la relación de compresión (γ = 5/3)</div>
      <ul className="ot-leyenda-graf">
        <li><span className="ot-muestra" style={{ background: COL.eta }} />Otto: η = 1 − r<sup>1−γ</sup></li>
        <li><span className="ot-muestra ot-muestra--punteada" style={{ borderColor: COL.carnot }} />{textoC}</li>
      </ul>
      <svg width={w} height={h} className="ot-svg" role="img"
           aria-label={`Rendimiento del ciclo Otto en función de r; en r = ${fmt(r, 2)} vale ${fmt(eta * 100, 1)} %`}>
        <Ejes w={w} h={h} m={m} sx={sx} sy={sy} xs={xs} ys={ys} tituloX="r = V₁/V₂" tituloY="η [%]"
              fmtY={v => fmt(v * 100, 0)} />
        {banda && (
          <g>
            <rect x={sx(R_LIMITE)} y={m.t} width={w - m.r - sx(R_LIMITE)} height={h - m.b - m.t} fill="#eceff1" opacity={0.85} />
            <text x={(sx(R_LIMITE) + w - m.r) / 2} y={sy(0.93)} textAnchor="middle" className="ot-rotulo" fill="#607d8b">
              T₂ &gt; 1500 K:
            </text>
            <text x={(sx(R_LIMITE) + w - m.r) / 2} y={sy(0.93) + 13} textAnchor="middle" className="ot-rotulo" fill="#607d8b">
              no cabe entre esos focos
            </text>
          </g>
        )}
        {kCarnot == null && etaC < 1 && (
          <line x1={m.l} x2={w - m.r} y1={sy(etaC)} y2={sy(etaC)} stroke={COL.carnot} strokeWidth={2} strokeDasharray="7 4" />
        )}
        {kCarnot != null && (
          <path d={ruta(curvaCarnotK(kCarnot), sx, sy, 'r', 'e')} fill="none" stroke={COL.carnot} strokeWidth={2} strokeDasharray="7 4" />
        )}
        <path d={ruta(CURVA_ETA, sx, sy, 'r', 'e')} fill="none" stroke={COL.eta} strokeWidth={2.6} />
        {lejosDel2 && (
          <g>
            <circle cx={sx(R_COMP)} cy={sy(etaOtto(R_COMP))} r={4.5} fill="#fff" stroke={COL.eta} strokeWidth={2} />
            <text x={sx(R_COMP) - 7} y={sy(etaOtto(R_COMP)) - 8} textAnchor="end" className="ot-rotulo" fill="#666">
              ejercicio
            </text>
          </g>
        )}
        <line x1={sx(r)} x2={sx(r)} y1={sy(eta)} y2={sy(0)} stroke={COL.r} strokeDasharray="2 3" />
        <line x1={sx(r)} x2={m.l} y1={sy(eta)} y2={sy(eta)} stroke={COL.eta} strokeDasharray="2 3" />
        {kCarnot != null && (
          <g>
            <line x1={sx(r)} x2={sx(r)} y1={sy(etaC)} y2={sy(eta)} stroke={COL.carnot} strokeDasharray="2 3" />
            <circle cx={sx(r)} cy={sy(etaC)} r={5} fill="#fff" stroke={COL.carnot} strokeWidth={2} />
            {/* a la izquierda del punto (la curva sube hacia la derecha); si no hay lugar, arriba. Halo blanco sobre la curva */}
            <text x={sx(r) - 100 > m.l ? sx(r) - 9 : sx(r) + 6} y={sy(etaC) - (sx(r) - 100 > m.l ? 6 : 18)}
                  textAnchor={sx(r) - 100 > m.l ? 'end' : 'start'} className="ot-rotulo" fill={COL.carnot} fontWeight="700"
                  stroke="#fff" strokeWidth={4} paintOrder="stroke" strokeLinejoin="round">
              Carnot: {fmt(etaC * 100, 1)} %
            </text>
          </g>
        )}
        <circle cx={sx(r)} cy={sy(eta)} r={6} fill={COL.eta} stroke="#fff" strokeWidth={2} />
        <text x={sx(r) + 9} y={sy(eta) + 16} className="ot-rotulo" fill={COL.eta} fontWeight="700">
          r = {fmt(r, 2)} → η = {fmt(eta * 100, 1)} %
        </text>
      </svg>
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// Barras de ΔU, Q y W por etapa (paso del balance)
// ═════════════════════════════════════════════════════════════════════════════
const MAGNITUDES = [['dU', 'ΔU', COL.U], ['Q', 'Q', COL.Q], ['W', 'W', COL.W]]

function BarrasBalance({ ancho, c, activa, onElegir }) {
  const w = ancho, h = 196
  const m = { l: 46, r: 8, t: 26, b: 26 }
  const sy = escala([-1.8e6, 1.8e6], [h - m.b, m.t])
  const grupos = [
    ...c.etapas.map((e, k) => ({ k, nombre: e.nombre, ...e })),
    { k: null, nombre: 'Ciclo', dU: 0, Q: c.qAbs + c.qCed, W: c.wNeto },
  ]
  const gw = (w - m.l - m.r) / grupos.length
  const bw = Math.min(16, gw * 0.24)
  const ys = w < 400 ? [-1500, 0, 1500] : [-1500, -1000, -500, 0, 500, 1000, 1500]

  return (
    <div className="ot-grafico">
      <div className="ot-grafico-titulo">ΔU, Q y W de cada etapa [kJ]</div>
      <ul className="ot-leyenda-graf">
        {MAGNITUDES.map(([clave, nombre, color]) => (
          <li key={clave}><span className="ot-muestra" style={{ background: color }} />{nombre}</li>
        ))}
      </ul>
      <svg width={w} height={h} className="ot-svg" role="img" aria-label="Barras de energía interna, calor y trabajo por etapa">
        {ys.map(v => (
          <g key={v}>
            <line x1={m.l} x2={w - m.r} y1={sy(v * 1000)} y2={sy(v * 1000)} stroke={v ? '#eceef4' : '#555'} />
            <text x={m.l - 6} y={sy(v * 1000) + 4} textAnchor="end" className="ot-marca">{fmtSigno(v, 0)}</text>
          </g>
        ))}
        {grupos.map((g, i) => {
          const x0 = m.l + i * gw
          const activo = g.k === activa || (activa == null && g.k == null)
          return (
            <g key={g.nombre} className="ot-barra-grupo" onClick={() => onElegir(g.k)} opacity={activo ? 1 : 0.35}>
              <rect x={x0 + 2} y={m.t - 4} width={gw - 4} height={h - m.b - m.t + 8} rx={6}
                    fill={activo ? '#f3f0fa' : 'transparent'} />
              {MAGNITUDES.map(([clave, , color], j) => {
                const v = g[clave]
                const x = x0 + gw / 2 + (j - 1) * (bw + 3) - bw / 2
                const y = Math.min(sy(v), sy(0))
                const alto = Math.max(Math.abs(sy(v) - sy(0)), 2)
                return <rect key={clave} x={x} y={Math.abs(v) < 1 ? sy(0) - 1 : y} width={bw} height={alto} fill={color} rx={2} />
              })}
              <text x={x0 + gw / 2} y={h - 8} textAnchor="middle" className="ot-marca" fontWeight={activo ? 700 : 400}>
                {g.nombre}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

// Barra de energía: el calor absorbido se reparte en trabajo neto y calor cedido
function BarraEnergia({ c }) {
  const eta = clamp(c.eta, 0, 1)
  return (
    <div className="ot-energia">
      <div className="ot-energia-titulo">
        Calor absorbido Q<sub>abs</sub> = {fmt(c.qAbs / 1000, 1)} kJ: a dónde va
      </div>
      <div className="ot-energia-barra" role="img"
           aria-label={`${fmt(eta * 100, 1)} % sale como trabajo y ${fmt((1 - eta) * 100, 1)} % se cede como calor`}>
        <div style={{ width: `${eta * 100}%`, background: COL.W }}>{eta > 0.14 && `W ${fmt(eta * 100, 1)} %`}</div>
        <div style={{ width: `${(1 - eta) * 100}%`, background: '#e57373' }}>
          {eta < 0.86 && `Q ced ${fmt((1 - eta) * 100, 1)} %`}
        </div>
      </div>
      <div className="ot-energia-pie">
        <span style={{ color: COL.W }}>W<sub>neto</sub> = {fmt(c.wNeto / 1000, 1)} kJ</span>
        <span style={{ color: COL.Q }}>|Q<sub>ced</sub>| = {fmt(-c.qCed / 1000, 1)} kJ</span>
      </div>
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
// Tabla de estados: se completa a medida que avanzan los pasos
// ═════════════════════════════════════════════════════════════════════════════
const REVELADOS = {
  0: ['P1', 'V1', 'T1', 'V2', 'P3', 'V3', 'V4'],
  2: ['T2', 'P2'],
  3: ['T3'],
  4: ['T4', 'P4'],
}
const NOMBRE_ESTADO = ['inicio compresión', 'fin compresión', 'fin aporte de calor', 'fin expansión']

function TablaEstados({ paso }) {
  const conocidos = new Set(Object.entries(REVELADOS).filter(([p]) => Number(p) <= paso).flatMap(([, v]) => v))
  const nuevos = new Set(REVELADOS[paso] ?? [])
  const celda = (clave, texto) => (
    <td className={nuevos.has(clave) ? 'ot-nuevo' : conocidos.has(clave) ? '' : 'ot-falta'}>
      {conocidos.has(clave) ? texto : '?'}
    </td>
  )
  return (
    <div className="ot-tabla-wrap">
      <table className="ot-tabla">
        <thead>
          <tr>
            <th>Estado</th>
            <th style={{ color: COL.P }}>P [atm]</th>
            <th style={{ color: COL.V }}>V [m³]</th>
            <th style={{ color: COL.T }}>T [K]</th>
          </tr>
        </thead>
        <tbody>
          {CICLO.estados.map((e, i) => (
            <tr key={i}>
              <th scope="row"><strong>{i + 1}</strong> <span className="ot-tabla-nombre">{NOMBRE_ESTADO[i]}</span></th>
              {celda(`P${i + 1}`, fmt(e.P, 2))}
              {celda(`V${i + 1}`, fmt(e.V, 2))}
              {celda(`T${i + 1}`, fmt(e.T, 1))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ═════════════════════════════════════════════════════════════════════════════
export default function OttoVisual({ paso }) {
  const [ref, ancho] = useAncho()
  const modo = MODOS[paso] ?? 'estados'

  const [etapaFija, setEtapaFija] = useState(null)        // balance: null = todo el ciclo
  const recorreCiclo = modo === 'ciclo' || (modo === 'balance' && etapaFija == null)
  const animado = modo === 'etapa' || modo === 'balance' || modo === 'ciclo'
  const { s, fijar, play, setPlay } = useRecorrido(animado, recorreCiclo ? 8 : 3)

  const [r, setR] = useState(R_COMP)
  const [k, setK] = useState(K_EJ)
  const [vista, setVista] = useState('TS')
  const [invertido, setInvertido] = useState(false)

  // Cada paso arranca de cero
  useEffect(() => {
    fijar(0); setPlay(true); setEtapaFija(null)
    setR(R_COMP); setK(K_EJ); setVista('TS'); setInvertido(false)
  }, [paso])

  const elegirEtapa = e => { setEtapaFija(e); fijar(0); setPlay(true) }

  // Etapa activa y punto que la recorre
  let activa = null, f = 0
  if (modo === 'etapa') { activa = ETAPA_DEL_PASO[paso]; f = s }
  else if (recorreCiclo) { activa = clamp(Math.floor(s * 4), 0, 3); f = clamp(s * 4 - activa, 0, 1) }
  else if (modo === 'balance') { activa = etapaFija; f = s }
  const pto = activa != null ? puntoEn(CICLO, activa, f) : null

  // En pantallas angostas el diagrama es proporcionalmente más alto, para que entren los rótulos
  const altoPV = (compacto = false) =>
    Math.round(clamp(ancho * (ancho < 450 ? 0.78 : compacto ? 0.54 : 0.64), 250, compacto ? 300 : 360))

  const lecturasPunto = () => pto && (
    <Grupo titulo="Punto sobre el ciclo">
      <Lecturas>
        <Lectura titulo="P" valor={`${fmt(pto.P, 2)} atm`} color={COL.P} />
        <Lectura titulo="V" valor={`${fmt(pto.V, 3)} m³`} color={COL.V} />
        <Lectura titulo="T" valor={`${fmt(pto.T, 1)} K`} color={COL.T} />
      </Lecturas>
    </Grupo>
  )

  const lecturasEtapa = () => {
    if (!pto) return null
    const e = CICLO.etapas[activa]
    return (
      <Grupo titulo={`Etapa ${e.nombre} (${e.tipo}): desde el estado ${e.de + 1} hasta el punto`}>
        <Lecturas>
          <Lectura titulo="ΔU" valor={kJ(pto.dU)} extra={`total ${kJ(e.dU)}`} color={COL.U} />
          <Lectura titulo="Q" valor={kJ(pto.Q)} extra={`total ${kJ(e.Q)}`} color={COL.Q} />
          <Lectura titulo="W" valor={kJ(pto.W)} extra={`total ${kJ(e.W)}`} color={COL.W} />
        </Lecturas>
      </Grupo>
    )
  }

  let contenido
  if (modo === 'estados') {
    contenido = (
      <>
        <DiagramaPV ancho={ancho} alto={altoPV()} c={CICLO} etiquetas resaltar={0} />
        <p className="ot-leyenda">
          El estado 1 (anillo) es el de <strong>mayor volumen y menor temperatura</strong>: ahí empieza la
          compresión. El ciclo se recorre en sentido horario; las curvas azules son adiabáticas y los
          tramos rojos, isocóricas.
        </p>
        <Lecturas>
          <Lectura titulo="r = V₁/V₂" valor="2" color={COL.r} />
          <Lectura titulo="n·R" valor={`${fmt(NR, 1)} J/K`} />
          <Lectura titulo="n" valor={`${fmt(N_MOL, 1)} mol`} />
        </Lecturas>
        <TablaEstados paso={paso} />
      </>
    )
  } else if (modo === 'gamma') {
    contenido = (
      <>
        <DiagramaPV ancho={ancho} alto={altoPV()} c={CICLO} comparar />
        <p className="ot-leyenda">
          Desde el estado 1, comprimiendo hasta la mitad del volumen: la <span style={{ color: COL.adiab }}>adiabática</span> termina
          más arriba que la <span style={{ color: COL.T }}>isoterma</span> porque el gas, además de achicarse, se calienta.
          Es más empinada: P ∝ V<sup>−γ</sup> con γ = 5/3, contra P ∝ V<sup>−1</sup>.
        </p>
        <Lecturas>
          <Lectura titulo={<>c<sub>V</sub> = 3/2·R</>} valor={`${fmt(CV, 2)}`} extra="J/(mol·K)" color={COL.V} />
          <Lectura titulo={<>c<sub>P</sub> = 5/2·R</>} valor={`${fmt(CP, 2)}`} extra="J/(mol·K)" color={COL.P} />
          <Lectura titulo={<>γ = c<sub>P</sub>/c<sub>V</sub></>} valor="5/3 ≈ 1,667" color="#6d4c41" />
        </Lecturas>
      </>
    )
  } else if (modo === 'etapa') {
    const LEYENDAS = [
      <>1→2: el volumen baja a la mitad sin intercambio de calor y la temperatura sube. El área rayada bajo la curva es el trabajo que <strong>recibe</strong> el gas (W &lt; 0).</>,
      <>2→3: el volumen no cambia, así que no hay trabajo (no hay área). Presión y temperatura suben juntas (P/T = cte): todo el calor que entra queda como energía interna.</>,
      <>3→4: el gas se expande sin intercambiar calor y se enfría. El área bajo la curva es el trabajo que <strong>entrega</strong> (W &gt; 0), mayor que el que recibió en la compresión.</>,
    ]
    const e4 = CICLO.estados[3]
    contenido = (
      <>
        <ControlRecorrido s={s} fijar={fijar} play={play} setPlay={setPlay}
                          texto={`Recorrido de la etapa ${CICLO.etapas[activa].nombre}`} />
        <DiagramaPV ancho={ancho} alto={altoPV()} c={CICLO} etiquetas activa={activa} punto={pto} sombra="etapa" />
        <p className="ot-leyenda">{LEYENDAS[activa]}</p>
        {lecturasPunto()}
        {lecturasEtapa()}
        {activa === 2 && (
          <Lecturas>
            <Lectura titulo="Cierre: P₄/T₄ = P₁/T₁" destacado
                     valor={`${fmt(e4.P / e4.T, 5)} = ${fmt(P1 / T1, 5)} atm/K ✔`} />
          </Lecturas>
        )}
        <TablaEstados paso={paso} />
      </>
    )
  } else if (modo === 'balance') {
    contenido = (
      <>
        <div className="fs-controls ot-controles">
          <div className="p2-chips" role="group" aria-label="Etapa">
            {[null, 0, 1, 2, 3].map(e => (
              <button key={String(e)} className={`p2-chip${etapaFija === e ? ' p2-chip--active' : ''}`}
                      onClick={() => elegirEtapa(e)}>
                {e == null ? 'Todo el ciclo' : ETAPAS[e].nombre}
              </button>
            ))}
          </div>
          <div className="fs-slider-row">
            <button className="tab-btn active ot-play" onClick={() => setPlay(p => !p)}>
              {play ? '❚❚ Pausa' : '▶ Play'}
            </button>
            <input type="range" min={0} max={1} step={0.002} value={s} className="fs-slider" aria-label="Recorrido"
                   onChange={ev => { setPlay(false); fijar(parseFloat(ev.target.value)) }} />
          </div>
        </div>
        <DiagramaPV ancho={ancho} alto={altoPV(true)} c={CICLO} etiquetas activa={activa} punto={pto} sombra="etapa" />
        <BarrasBalance ancho={ancho} c={CICLO} activa={etapaFija ?? activa} onElegir={elegirEtapa} />
        {lecturasEtapa()}
      </>
    )
  } else if (modo === 'ciclo') {
    // Acumulado desde el estado 1: etapas completas + lo recorrido de la actual
    const previas = CICLO.etapas.slice(0, activa)
    const suma = clave => previas.reduce((t, e) => t + e[clave], 0) + pto[clave]
    contenido = (
      <>
        <ControlRecorrido s={s} fijar={fijar} play={play} setPlay={setPlay} texto="Recorrido del ciclo desde el estado 1" />
        <DiagramaPV ancho={ancho} alto={altoPV()} c={CICLO} etiquetas punto={pto} sombra="ciclo" />
        <p className="ot-leyenda">
          El área encerrada es el trabajo neto de una vuelta. Al completar el ciclo, ΔU vuelve a 0 y
          lo que queda es Q = W = {fmt(CICLO.wNeto / 1000, 1)} kJ.
        </p>
        {lecturasPunto()}
        <Grupo titulo={`Acumulado desde el estado 1 (ahora en ${CICLO.etapas[activa].nombre})`}>
          <Lecturas>
            <Lectura titulo="ΔU" valor={kJ(suma('dU'))} color={COL.U} />
            <Lectura titulo="Q" valor={kJ(suma('Q'))} color={COL.Q} />
            <Lectura titulo="W" valor={kJ(suma('W'))} color={COL.W} destacado={s >= 1} />
          </Lecturas>
        </Grupo>
      </>
    )
  } else if (modo === 'rendimiento') {
    const c = ciclo(r, k * P1 * r ** (5 / 3))
    const esEjercicio = Math.abs(r - R_COMP) < 1e-6 && Math.abs(k - K_EJ) < 1e-6
    contenido = (
      <>
        <div className="fs-controls ot-controles">
          <Deslizador etiqueta={`r = ${fmt(r, 2)}`} valor={r} min={1.25} max={4} paso={0.05} onChange={setR} color={COL.r} />
          <Deslizador etiqueta={`P₃ = ${fmt(c.estados[2].P, 1)} atm`} valor={k} min={1.2} max={5} paso={0.01}
                      onChange={setK} color={COL.Q} />
          <div className="ot-botones">
            <button className={`tab-btn${esEjercicio ? ' active' : ''}`} onClick={() => { setR(R_COMP); setK(K_EJ) }}>
              Ejercicio (P₃ = 50 atm)
            </button>
            <button className={`tab-btn${r === R_COMP && k === K_ALT ? ' active' : ''}`}
                    onClick={() => { setR(R_COMP); setK(K_ALT) }}>
              Lectura alternativa (P₃ = 5·P₂)
            </button>
          </div>
        </div>
        <DiagramaPV ancho={ancho} alto={altoPV(true)} c={c} cRef={esEjercicio ? null : CICLO} sombra="ciclo" />
        <BarraEnergia c={c} />
        <GraficoEta ancho={ancho} r={r} etaC={c.etaCarnot} kCarnot={k}
                    textoC={<>Carnot entre T₁ y T₃ del mismo ciclo (η = 1 − r<sup>1−γ</sup>/k)</>} />
        <p className="ot-leyenda">
          Mové P₃: el ciclo crece o se achica, W y Q<sub>abs</sub> cambian juntos y <strong>η no se mueve</strong>.
          Mové r: η cambia. La cota de Carnot sí depende de las temperaturas.
        </p>
        <Lecturas>
          <Lectura titulo={<>Q<sub>abs</sub></>} valor={`${fmt(c.qAbs / 1000, 1)} kJ`} color={COL.Q} />
          <Lectura titulo={<>W<sub>neto</sub></>} valor={`${fmt(c.wNeto / 1000, 1)} kJ`} color={COL.W} />
          <Lectura titulo={<>η = W/Q<sub>abs</sub></>} valor={`${fmt(c.eta * 100, 1)} %`} color={COL.eta} destacado />
        </Lecturas>
      </>
    )
  } else {
    // carnot
    const c = cicloConTmax(r)
    const [, e2, , e4] = c.estados
    contenido = (
      <>
        <div className="fs-controls ot-controles">
          <div className="ot-botones">
            <div className="ot-segmentado" role="group" aria-label="Diagrama">
              {[['TS', 'Plano T–S'], ['PV', 'Plano P–V']].map(([id, txt]) => (
                <button key={id} className={`tab-btn${vista === id ? ' active' : ''}`} onClick={() => setVista(id)}>{txt}</button>
              ))}
            </div>
            <div className="ot-segmentado" role="group" aria-label="Sentido">
              {[[false, 'Motor'], [true, 'Al revés']].map(([inv, txt]) => (
                <button key={txt} className={`tab-btn${invertido === inv ? ' active' : ''}`} onClick={() => setInvertido(inv)}>{txt}</button>
              ))}
            </div>
          </div>
          <Deslizador etiqueta={`r = ${fmt(r, 2)}`} valor={r} min={1.25} max={3.9} paso={0.05} onChange={setR} color={COL.r} />
          <div className="ot-ayuda">Con T₁ = 600 K y T<sub>máx</sub> = 1500 K fijas (los mismos focos).</div>
        </div>
        {vista === 'TS'
          ? <DiagramaTS ancho={ancho} alto={altoPV(true)} c={c} invertido={invertido} />
          : <DiagramaPV ancho={ancho} alto={altoPV(true)} c={c} cRef={r === R_COMP ? null : CICLO}
                        sombra="ciclo" isotermas={[T1, T_MAX_EJ]} invertido={invertido} />}
        <p className="ot-leyenda">
          {invertido
            ? <>Al revés el gas absorbe calor en la isocórica fría y lo cede en la caliente: lleva calor de frío a caliente, pero solo porque recibe trabajo ({fmt(c.wNeto / 1000, 1)} kJ). Eso es Clausius.</>
            : vista === 'TS'
              ? <>El calor entra mientras T sube de {fmt(e2.T, 0)} a 1500 K y sale mientras baja de {fmt(e4.T, 0)} a 600 K: nunca a la temperatura de los focos. Por eso el Otto queda adentro del rectángulo de Carnot.</>
              : <>El Otto toca la isoterma de 600 K solo en 1 y la de 1500 K solo en 3. Un Carnot intercambiaría todo el calor sobre esas dos isotermas.</>}
          {!invertido && r > 3.2 && <> Con r cerca de 3,95 el Otto se acerca al 60 %, pero el ciclo se achica hasta no dar trabajo.</>}
        </p>
        <GraficoEta ancho={ancho} r={r} etaC={c.etaCarnot} banda
                    textoC={`Carnot entre 600 K y 1500 K: ${fmt(c.etaCarnot * 100, 1)} %`} />
        <Lecturas>
          {invertido ? (
            <>
              <Lectura titulo="Q en 1→4 (fría)" valor={kJ(-c.qCed)} extra="entra al gas" color={COL.Q} />
              <Lectura titulo="Q en 3→2 (caliente)" valor={kJ(-c.qAbs)} extra="sale del gas" color={COL.Q} />
              <Lectura titulo="W" valor={kJ(-c.wNeto)} extra="lo recibe el gas" color={COL.W} />
            </>
          ) : (
            <>
              <Lectura titulo="η Otto" valor={`${fmt(c.eta * 100, 1)} %`} color={COL.eta} />
              <Lectura titulo="η Carnot" valor={`${fmt(c.etaCarnot * 100, 1)} %`} color={COL.carnot} />
              <Lectura titulo="ΔS₂₃ = −ΔS₄₁" valor={`${fmt(c.dS, 1)} J/K`} color={COL.S} />
              <Lectura titulo={<>∮ δQ/T<sub>foco</sub></>} valor={`${fmtSigno(c.clausius / 1000, 3)} kJ/K`} extra="< 0: irreversible" color={COL.S} />
            </>
          )}
        </Lecturas>
      </>
    )
  }

  return <div className="ot-visual" ref={ref}>{contenido}</div>
}
