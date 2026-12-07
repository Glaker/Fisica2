import { Cita, Nota, Seccion, TablaSimbolos, TarjetasPide, Suposiciones } from '../../parcial2/EnunciadoPartes'

const SIMBOLOS = [
  { tex: 'P',      que: 'Presión del gas (P₁ = 10 atm; 1 atm = 101 325 Pa)',                 unidad: 'Pa (o atm)' },
  { tex: 'V',      que: 'Volumen que ocupa el gas (V₁ = 1,2 m³)',                            unidad: 'm³' },
  { tex: 'T',      que: 'Temperatura absoluta (T₁ = 600 K)',                                 unidad: 'K' },
  { tex: 'n',      que: 'Cantidad de gas (moles); constante porque el sistema es cerrado',   unidad: 'mol' },
  { tex: 'R',      que: 'Constante de los gases = 8,314 J/(mol·K)',                          unidad: 'J/(mol·K)' },
  { tex: 'c_V',    que: 'Calor específico molar a volumen constante; monoatómico: 3/2·R',    unidad: 'J/(mol·K)' },
  { tex: 'c_P',    que: 'Calor específico molar a presión constante; monoatómico: 5/2·R',    unidad: 'J/(mol·K)' },
  { tex: '\\gamma', que: <>Coeficiente adiabático c<sub>P</sub>/c<sub>V</sub>; monoatómico: 5/3</>, unidad: '—' },
  { tex: 'r',      que: 'Relación de compresión V₁/V₂ (volumen máximo / mínimo)',            unidad: '—' },
  { tex: 'Q',      que: 'Calor intercambiado; Q > 0 si el gas lo absorbe',                   unidad: 'J' },
  { tex: 'W',      que: 'Trabajo realizado POR el gas; W > 0 en la expansión',               unidad: 'J' },
  { tex: '\\Delta U', que: 'Variación de energía interna del gas',                            unidad: 'J' },
  { tex: '\\eta',  que: 'Rendimiento: fracción del calor absorbido que sale como trabajo',   unidad: '— (o %)' },
]

const PIDE = [
  { titulo: 'a) Diagrama P–V',             contenido: <>Dibujar el ciclo en el plano P–V, con las adiabáticas como curvas P·V<sup>γ</sup> = cte.</> },
  { titulo: 'b) Estados',                  contenido: <>Presión, volumen y temperatura de los cuatro estados del ciclo.</> },
  { titulo: 'c) Energía, trabajo y calor', contenido: <>ΔU, W y Q en cada etapa y en el ciclo completo.</> },
  { titulo: 'd) Rendimiento y Carnot',     contenido: <>Rendimiento del ciclo y, si es posible, comparación con una máquina de Carnot.</> },
  { titulo: 'e) Segundo principio',        contenido: <>Relación con los enunciados de Kelvin-Planck y de Clausius.</> },
]

const SUPOSICIONES = [
  {
    id: 'ideal',
    chip: 'Gas ideal',
    texto: 'Vale PV = nRT en todos los estados, y la energía interna depende solo de la temperatura: U = U(T). Es razonable a estas presiones (10 a 50 atm) y temperaturas altas (600 a 1500 K), lejos de la condensación.',
  },
  {
    id: 'cerrado',
    chip: 'Sistema cerrado',
    texto: 'No entra ni sale gas: n es constante en todo el ciclo. Con eso n·R = P₁V₁/T₁ = 2026,5 J/K sirve para los cuatro estados. (En un motor real se renueva la mezcla en cada vuelta; el ciclo ideal lo reemplaza por la isocórica 4→1.)',
  },
  {
    id: 'cuasi',
    chip: 'Procesos cuasiestáticos',
    texto: 'Cada etapa pasa por estados de equilibrio, así que P y T están definidas en todo momento y el camino se puede dibujar como una curva en el plano P–V. Por eso W = ∫P dV y las adiabáticas son reversibles (P·Vᵞ = cte).',
  },
  {
    id: 'otto',
    chip: 'Ciclo Otto ideal',
    texto: 'Cuatro etapas: 1→2 compresión adiabática, 2→3 aporte de calor a volumen constante, 3→4 expansión adiabática y 4→1 cesión de calor a volumen constante. "Parte del punto de menor temperatura y mayor volumen" identifica el estado dado como el estado 1, el comienzo de la compresión.',
  },
  {
    id: 'quintuplica',
    chip: '"Quintuplica su presión inicial"',
    texto: 'Se lee "presión inicial" como la presión inicial del gas, P₁ = 10 atm: la isocórica 2→3 lleva a P₃ = 5·P₁ = 50 atm, y da T₃ = 2,5·T₁ = 1500 K justo. La lectura alternativa (quintuplicar P₂, la presión al comienzo de esa etapa) daría P₃ = 158,7 atm y T₃ = 4762 K. El rendimiento es el mismo en los dos casos (37,0 %) porque en el Otto solo depende de r; lo que cambia es la comparación con Carnot del punto d).',
  },
  {
    id: 'signos',
    chip: 'Criterio de signos',
    texto: 'Primer principio como ΔU = Q − W, con W el trabajo que hace el gas. Q > 0: el gas absorbe calor. W > 0: el gas se expande y entrega trabajo; W < 0: se lo comprime y recibe trabajo.',
  },
]

export default function OttoEnunciado() {
  return (
    <div>
      {/* 1 ── Texto original */}
      <Cita>
        <p>
          Un gas ideal monoatómico es sometido a realizar un ciclo Otto. Inicialmente el gas está a
          600 K y ocupa un volumen de 1,2 m³ a una presión de 10 atm. Parte del punto de menor
          temperatura y mayor volumen, comprimiendo el gas hasta disminuir a la mitad su volumen.
          Luego quintuplica su presión inicial.
        </p>
      </Cita>
      <Nota>
        Las consignas a) a e) se resumen abajo. Los datos alcanzan para todo el ciclo: el estado 1
        completo, la relación de compresión (r = 2) y la presión máxima (P₃ = 50 atm).
      </Nota>

      {/* 2 ── Qué es cada cosa */}
      <Seccion titulo="Qué es cada cosa">
        <TablaSimbolos filas={SIMBOLOS} />
      </Seccion>

      {/* 3 ── Qué pide */}
      <Seccion titulo="Qué pide">
        <TarjetasPide tarjetas={PIDE} />
      </Seccion>

      {/* 4 ── Suposiciones */}
      <Seccion titulo="Suposiciones">
        <Suposiciones items={SUPOSICIONES} />
      </Seccion>
    </div>
  )
}
