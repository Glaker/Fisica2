// ── Datos del ejercicio 2 del Parcial 3: conducción a través de paredes y balde que se congela ──
// Unidades SI: espesores en m, áreas en m², k en W/(m·K), R en K/W, potencias en W, energías en J.
// Los k, L_f y c_hielo no los da el enunciado: son los valores de tabla adoptados en la resolución.

export const T_HAB = 0          // °C: el balde con hielo y agua en equilibrio fija la habitación
export const T_EXT = -20        // °C
export const DT = T_HAB - T_EXT // 20 °C (= 20 K de diferencia)

// Materiales: k adoptado y rango usual en tablas
export const MATERIALES = {
  madera:   { nombre: 'Madera',   k: 0.08,  rango: '0,04 – 0,17' },
  vidrio:   { nombre: 'Vidrio',   k: 0.80,  rango: '0,7 – 1,0' },
  aerogel:  { nombre: 'Aerogel',  k: 0.020, rango: '0,013 – 0,030' },
  ladrillo: { nombre: 'Ladrillo', k: 0.80,  rango: '0,6 – 0,9' },
}

export const L_F = 334e3        // J/kg   (rango 333 – 335 kJ/kg)
export const C_HIELO = 2090     // J/(kg·K) (rango 2,0 – 2,1 kJ/(kg·K))

// Geometría
export const A_PARED = 4 * 3                 // 12 m²: pared exterior
export const A_VENTANA = 2 * 1               // 2 m²
export const A_OPACA = A_PARED - A_VENTANA   // 10 m²: aerogel + madera (el aerogel no cubre la ventana)
export const A_INTERIOR = 3 * (4 * 3)        // 36 m²: hipótesis de planta 4 m × 4 m, alto 3 m

export const E = { aerogel: 0.05, madera: 0.04, vidrio: 0.006, ladrillo: 0.15 }   // m

// Resistencia térmica de conducción de una capa: R = e / (k·A)
export const resistencia = (e, k, A) => e / (k * A)

export const R_AEROGEL = resistencia(E.aerogel, MATERIALES.aerogel.k, A_OPACA)   // 0,250 K/W
export const R_MADERA = resistencia(E.madera, MATERIALES.madera.k, A_OPACA)      // 0,050 K/W
export const R_OPACA = R_AEROGEL + R_MADERA                                       // 0,300 K/W (serie)
export const R_VIDRIO = resistencia(E.vidrio, MATERIALES.vidrio.k, A_VENTANA)    // 0,00375 K/W

export const Q_OPACA = DT / R_OPACA          // 66,7 W
export const Q_VENTANA = DT / R_VIDRIO       // 5333,3 W
export const Q_TOTAL = Q_OPACA + Q_VENTANA   // 5400 W (ramas en paralelo)

// Temperatura de la interfase aerogel | madera en la pared opaca
export const T_INTERFASE = T_HAB - Q_OPACA * R_AEROGEL   // −16,7 °C

// (b) Habitaciones lindantes: todo lo que sale por la pared exterior entra por el ladrillo
export const rLadrillo = A => resistencia(E.ladrillo, MATERIALES.ladrillo.k, A)
export const tVecinas = (A, q = Q_TOTAL) => T_HAB + q * rLadrillo(A)
export const SENSIBILIDAD = [
  { A: 12, texto: 'una sola pared interior' },
  { A: 24, texto: 'dos paredes' },
  { A: 36, texto: 'tres paredes (hipótesis adoptada)' },
  { A: 52, texto: 'tres paredes + techo de 4 × 4' },
]

// (c) Balde: 0,5 kg de hielo + 1,5 kg de agua a 0 °C → 2,0 kg de hielo a −20 °C
export const M_HIELO = 0.5
export const M_AGUA = 1.5
export const M_TOTAL = M_HIELO + M_AGUA
export const Q_FASE = M_AGUA * L_F                       // 501,0 kJ: solidificación a 0 °C
export const Q_ENFRIAR = M_TOTAL * C_HIELO * DT           // 83,6 kJ: hielo de 0 a −20 °C
export const Q_BALDE = Q_FASE + Q_ENFRIAR                 // 584,6 kJ
export const KCAL = 4186                                  // J

// Estado del balde después de extraerle q joules (camino: primero solidifica, después se enfría)
export function estadoBalde(q) {
  const x = Math.min(Math.max(q, 0), Q_BALDE)
  if (x <= Q_FASE) {
    const congelada = x / L_F
    return { T: 0, mHielo: M_HIELO + congelada, mAgua: M_AGUA - congelada, fase: 'cambio' }
  }
  return { T: -(x - Q_FASE) / (M_TOTAL * C_HIELO), mHielo: M_TOTAL, mAgua: 0, fase: 'hielo' }
}

// ── Limitaciones: películas de aire (convección + radiación) en las dos caras ──────────────────
export const H_INT = 8     // W/(m²·K)
export const H_EXT = 25    // W/(m²·K)
export const rPelicula = (h, A) => 1 / (h * A)

// Las dos ramas en paralelo de la pared exterior, capa por capa, con la temperatura en cada interfase.
// peliculas: agrega las películas de aire de las dos caras; kAerogel: para ver cuánto pesa ese dato.
export function ramas({ peliculas = false, kAerogel = MATERIALES.aerogel.k } = {}) {
  const armar = (capas, A) => {
    const todas = peliculas
      ? [{ id: 'int', nombre: 'aire', pelicula: true, e: 0, r: rPelicula(H_INT, A) },
         ...capas,
         { id: 'ext', nombre: 'aire', pelicula: true, e: 0, r: rPelicula(H_EXT, A) }]
      : capas
    const r = todas.reduce((t, c) => t + c.r, 0)
    const q = DT / r
    let T = T_HAB
    const conT = todas.map(c => { const dT = q * c.r; const out = { ...c, dT, T0: T, T1: T - dT }; T -= dT; return out })
    return { A, r, q, capas: conT }
  }
  const opaca = armar([
    { id: 'aerogel', nombre: 'aerogel', e: E.aerogel, r: resistencia(E.aerogel, kAerogel, A_OPACA) },
    { id: 'madera', nombre: 'madera', e: E.madera, r: R_MADERA },
  ], A_OPACA)
  const ventana = armar([{ id: 'vidrio', nombre: 'vidrio', e: E.vidrio, r: R_VIDRIO }], A_VENTANA)
  return { opaca, ventana, total: opaca.q + ventana.q }
}

export const PERDIDAS_PELICULAS = ramas({ peliculas: true }).total   // ≈ 295 W

// Salto de temperatura a través del ladrillo (36 m²) para una pérdida q; con películas en sus dos caras
// interiores (h = 8 W/m²K de cada lado) si se pide
export const saltoLadrillo = (q, conPeliculas = false) =>
  q * (rLadrillo(A_INTERIOR) + (conPeliculas ? 2 * rPelicula(H_INT, A_INTERIOR) : 0))

// ── Camino alternativo del balde (solo para ilustrar que Q = ΔH no depende del camino) ──────────
// B: primero se enfría todo hasta −20 °C con el agua sobreenfriada (sigue líquida) y después el agua
// solidifica a −20 °C. El calor latente a −20 °C sale de pedir que ΔH sea el mismo por los dos caminos
// (ley de Kirchhoff): L(−20 °C) = L_f − (c_agua − c_hielo)·20 K.
export const C_AGUA = 4186                                     // J/(kg·K)
export const L_F_M20 = L_F - (C_AGUA - C_HIELO) * DT            // 292,1 kJ/kg
export const Q_B_ENFRIAR = (M_AGUA * C_AGUA + M_HIELO * C_HIELO) * DT   // 146,5 kJ
export const Q_B_FASE = M_AGUA * L_F_M20                        // 438,1 kJ  (suma: 584,6 kJ)

export function estadoBaldeB(q) {
  const x = Math.min(Math.max(q, 0), Q_BALDE)
  if (x <= Q_B_ENFRIAR) {
    return { T: -x / (M_AGUA * C_AGUA + M_HIELO * C_HIELO), mHielo: M_HIELO, mAgua: M_AGUA, fase: 'sobreenfriada' }
  }
  const congelada = (x - Q_B_ENFRIAR) / L_F_M20
  return { T: T_EXT, mHielo: M_HIELO + congelada, mAgua: M_AGUA - congelada, fase: 'cambio' }
}

// Colores de cada magnitud (los mismos que .mc-p* en paredes/Paredes.css)
export const COL = {
  T: '#ef6c00',
  Q: '#c62828',
  R: '#6d4c41',
  k: '#00838f',
  e: '#3949ab',
  A: '#2e7d32',
  H: '#8e24aa',
  L: '#ad1457',
  c: '#0277bd',
  m: '#546e7a',
  h: '#827717',
  frio: '#1565c0',
  aerogel: '#fff3c4',
  madera: '#d7b98e',
  vidrio: '#b3e5fc',
  ladrillo: '#e0a38a',
  agua: '#4fc3f7',
  hielo: '#e3f2fd',
}
