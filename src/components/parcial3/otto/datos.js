// ── Datos del ejercicio 1 del Parcial 3: ciclo Otto con gas ideal monoatómico ─────────────────
// Unidades: P en atm (para mostrar), V en m³, T en K, energías en J. Criterio de signos:
// ΔU = Q − W, con W = trabajo realizado POR el gas (W > 0 en la expansión).

export const R_GAS = 8.314            // J/(mol·K)
export const ATM = 101325             // Pa
export const GAMMA = 5 / 3            // gas monoatómico: c_P / c_V
export const CV = 1.5 * R_GAS         // J/(mol·K) = 12,47
export const CP = 2.5 * R_GAS         // J/(mol·K) = 20,79

// Estado 1 (dado) y lectura del enunciado
export const T1 = 600                 // K
export const V1 = 1.2                 // m³
export const P1 = 10                  // atm
export const R_COMP = 2               // r = V₁ / V₂ ("hasta disminuir a la mitad su volumen")
export const P3 = 50                  // atm (P₃ = 5·P₁)
export const T_MAX_EJ = 1500          // K: T₃ del ejercicio (foco caliente para Carnot)

// n·R = P₁V₁/T₁ = 2026,5 J/K   n = 243,7 mol   n·c_V = 3039,8 J/K
export const NR = (P1 * ATM * V1) / T1
export const N_MOL = NR / R_GAS
export const NCV = 1.5 * NR

// Colores de cada magnitud (los mismos que .mc-t* en Otto.css)
export const COL = {
  P: '#3949ab',
  V: '#00838f',
  T: '#ef6c00',
  Q: '#c62828',
  W: '#2e7d32',
  U: '#8e24aa',
  eta: '#ad1457',
  r: '#0277bd',
  S: '#546e7a',
  adiab: '#1e4d8c',       // curvas adiabáticas
  carnot: '#455a64',      // referencia de Carnot
}

export const ETAPAS = [
  { id: '12', de: 0, a: 1, nombre: '1→2', tipo: 'adiabática', detalle: 'compresión' },
  { id: '23', de: 1, a: 2, nombre: '2→3', tipo: 'isocórica',  detalle: 'aporte de calor' },
  { id: '34', de: 2, a: 3, nombre: '3→4', tipo: 'adiabática', detalle: 'expansión' },
  { id: '41', de: 3, a: 0, nombre: '4→1', tipo: 'isocórica',  detalle: 'cesión de calor' },
]

export const esAdiabatica = k => k % 2 === 0

// P·V en joules (P en atm)
const pv = (p, v) => p * ATM * v

/*
 * Ciclo Otto que parte del estado 1 dado, con relación de compresión r y presión p3 [atm] al
 * final del aporte de calor. Con los valores por defecto es el ciclo del ejercicio.
 * Devuelve los 4 estados { P, V, T } y, por etapa, { dU, Q, W } en J.
 */
export function ciclo(r = R_COMP, p3 = P3) {
  const v2 = V1 / r
  const p2 = P1 * r ** GAMMA
  const t2 = T1 * r ** (GAMMA - 1)
  const t3 = pv(p3, v2) / NR
  const p4 = p3 * r ** -GAMMA
  const t4 = t3 * r ** (1 - GAMMA)
  const estados = [
    { P: P1, V: V1, T: T1 },
    { P: p2, V: v2, T: t2 },
    { P: p3, V: v2, T: t3 },
    { P: p4, V: V1, T: t4 },
  ]
  const etapas = ETAPAS.map((e, k) => {
    const i = estados[e.de], f = estados[e.a]
    const dU = NCV * (f.T - i.T)
    const W = esAdiabatica(k) ? -dU : 0
    return { ...e, dU, Q: dU + W, W }
  })
  const qAbs = etapas[1].Q
  const qCed = etapas[3].Q          // negativo
  const wNeto = etapas[0].W + etapas[2].W
  return {
    r, estados, etapas, qAbs, qCed, wNeto,
    eta: wNeto / qAbs,
    etaCarnot: 1 - T1 / t3,
    dS: NCV * Math.log(t3 / t2),                   // ΔS₂₃ = −ΔS₄₁
    clausius: qAbs / t3 + qCed / T1,               // ∮δQ/T_foco con focos a T₃ y T₁ [J/K]
  }
}

// Ciclo con T₁ = 600 K y T_máx = T₃ fija (misma pareja de focos), variando r.
// Solo existe si T₂ < T_máx, es decir r < R_LIMITE.
export const cicloConTmax = (r, tMax = T_MAX_EJ) => ciclo(r, (NR * tMax) / (V1 / r) / ATM)
export const R_LIMITE = (T_MAX_EJ / T1) ** (1 / (GAMMA - 1))   // ≈ 3,95

export const etaOtto = r => 1 - r ** (1 - GAMMA)

/*
 * Punto sobre la etapa k (0 a 3) a una fracción f ∈ [0, 1] de su recorrido:
 * en las adiabáticas avanza V de forma pareja (P = Pᵢ·(Vᵢ/V)^γ); en las isocóricas, P.
 * Devuelve { P, V, T } y lo acumulado desde el comienzo de la etapa { dU, Q, W } [J].
 */
export function puntoEn(c, k, f) {
  const i = c.estados[ETAPAS[k].de], fin = c.estados[ETAPAS[k].a]
  let P, V
  if (esAdiabatica(k)) {
    V = i.V + (fin.V - i.V) * f
    P = i.P * (i.V / V) ** GAMMA
  } else {
    V = i.V
    P = i.P + (fin.P - i.P) * f
  }
  const T = pv(P, V) / NR
  const dU = NCV * (T - i.T)
  const W = esAdiabatica(k) ? (pv(P, V) - pv(i.P, i.V)) / (1 - GAMMA) : 0
  return { P, V, T, dU, W, Q: dU + W }
}

// Muestras { V, P } de la etapa k (para dibujar la curva real P·V^γ = cte)
export function muestras(c, k, n = 60) {
  return Array.from({ length: n + 1 }, (_, j) => puntoEn(c, k, j / n))
}

// Entropía del gas respecto del estado 1: S − S₁ = n·c_V·ln(T/T₁) + n·R·ln(V/V₁)  [J/K]
export const entropia = (T, V) => NCV * Math.log(T / T1) + NR * Math.log(V / V1)

export const CICLO = ciclo()
