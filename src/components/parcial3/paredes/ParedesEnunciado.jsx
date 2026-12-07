import { Cita, Nota, Seccion, TablaSimbolos, TarjetasPide, Suposiciones } from '../../parcial2/EnunciadoPartes'
import { MATERIALES } from './datos'

const SIMBOLOS = [
  { tex: 'T',        que: 'Temperatura (habitación 0 °C, exterior −20 °C). Los saltos ΔT valen lo mismo en °C y en K', unidad: '°C o K' },
  { tex: '\\dot Q',  que: 'Potencia calorífica: calor que atraviesa la pared por unidad de tiempo',                    unidad: 'W' },
  { tex: 'k',        que: 'Conductividad térmica del material (dato de tabla)',                                       unidad: 'W/(m·K)' },
  { tex: 'e',        que: 'Espesor de la capa (aerogel 5 cm, madera 4 cm, vidrio 6 mm, ladrillo 15 cm)',               unidad: 'm' },
  { tex: 'A',        que: 'Área que atraviesa el calor (pared opaca 10 m², ventana 2 m², ladrillo 36 m²)',             unidad: 'm²' },
  { tex: 'R',        que: 'Resistencia térmica de conducción, R = e/(k·A)',                                           unidad: 'K/W' },
  { tex: 'm',        que: 'Masa (hielo 0,5 kg, agua 1,5 kg)',                                                          unidad: 'kg' },
  { tex: 'L_f',      que: 'Calor latente de fusión del agua (dato de tabla)',                                         unidad: 'J/kg' },
  { tex: 'c',        que: 'Calor específico (del hielo, dato de tabla)',                                              unidad: 'J/(kg·K)' },
  { tex: 'Q',        que: 'Calor intercambiado (energía); en (c), la que se le extrae al balde',                      unidad: 'J' },
  { tex: 'H',        que: 'Entalpía, H = U + PV. A presión constante, Q = ΔH',                                        unidad: 'J' },
  { tex: 'h',        que: 'Coeficiente de película (convección + radiación), solo para discutir el modelo',           unidad: 'W/(m²·K)' },
]

const TABLA = [
  { mag: <>k<sub>madera</sub></>,   valor: `${MATERIALES.madera.k.toFixed(2).replace('.', ',')} W/(m·K)`,   rango: MATERIALES.madera.rango },
  { mag: <>k<sub>vidrio</sub></>,   valor: `${MATERIALES.vidrio.k.toFixed(2).replace('.', ',')} W/(m·K)`,   rango: MATERIALES.vidrio.rango },
  { mag: <>k<sub>aerogel</sub></>,  valor: `${MATERIALES.aerogel.k.toFixed(3).replace('.', ',')} W/(m·K)`,  rango: MATERIALES.aerogel.rango },
  { mag: <>k<sub>ladrillo</sub></>, valor: `${MATERIALES.ladrillo.k.toFixed(2).replace('.', ',')} W/(m·K)`, rango: MATERIALES.ladrillo.rango },
  { mag: <>L<sub>f</sub> (agua)</>, valor: '334 kJ/kg',      rango: '333 – 335 kJ/kg' },
  { mag: <>c<sub>hielo</sub></>, valor: '2090 J/(kg·K)',  rango: '2,0 – 2,1 kJ/(kg·K)' },
]

const PIDE = [
  { titulo: 'a) Potencia perdida',      contenido: <>Calor por unidad de tiempo que se pierde hacia el exterior a través de la pared de madera con aerogel y de la ventana.</> },
  { titulo: 'b) Habitaciones lindantes', contenido: <>Temperatura de las habitaciones vecinas para que la del balde se mantenga, con el calor entrando por las paredes de ladrillo.</> },
  { titulo: 'c) El balde',               contenido: <>Si se rompe la calefacción: ¿se congela todo el balde? ¿Cuánta energía hay que extraerle para llegar al estado final?</> },
]

const SUPOSICIONES = [
  {
    id: 'equilibrio',
    chip: 'Equilibrio con la habitación',
    texto: '"En equilibrio térmico" se lee como equilibrio del balde con la habitación (si fuera solo entre el hielo y el agua, la habitación quedaría indeterminada). Hielo y agua solo coexisten a 0 °C a presión atmosférica: la habitación está a 0 °C.',
  },
  {
    id: 'estacionario',
    chip: 'Régimen estacionario',
    texto: 'Las temperaturas no cambian con el tiempo, así que el mismo Q̇ atraviesa cada capa en serie y lo que entra a la habitación es igual a lo que sale.',
  },
  {
    id: '1d',
    chip: 'Conducción 1D',
    texto: 'El calor va perpendicular a las paredes. Se desprecian los efectos de borde y los puentes térmicos (marco de la ventana, uniones).',
  },
  {
    id: 'k',
    chip: 'k constantes',
    texto: 'Las conductividades no cambian en el rango de temperaturas (0 a −20 °C y, del lado del ladrillo, hasta la temperatura de las vecinas).',
  },
  {
    id: 'conduccion',
    chip: 'Solo conducción',
    texto: 'No se incluyen las películas de aire (convección y radiación) en las caras de las paredes, porque el enunciado no da coeficientes de película. En el último paso se ve cuánto pesa esta hipótesis.',
  },
  {
    id: 'aerogel',
    chip: 'El aerogel no cubre la ventana',
    texto: 'El recubrimiento va sobre la parte opaca: la pared de 12 m² se divide en 10 m² de aerogel + madera y 2 m² de vidrio.',
  },
  {
    id: 'adiabaticos',
    chip: 'Piso y techo adiabáticos',
    texto: 'Todo el calor que entra a la habitación lo hace por las paredes interiores de ladrillo.',
  },
  {
    id: 'planta',
    chip: 'Habitación de 4 × 4 × 3 m',
    texto: 'El enunciado no da la profundidad. Se adopta planta cuadrada de 4 m × 4 m y 3 m de alto: las otras tres paredes son interiores y suman 36 m² de ladrillo. El resultado de (b) depende de este dato (ver la tabla de sensibilidad).',
  },
  {
    id: 'balde',
    chip: 'Sin capacidad calorífica del balde',
    texto: 'No se cuenta el recipiente en el punto (c): el enunciado no da su masa ni su material.',
  },
]

export default function ParedesEnunciado() {
  return (
    <div>
      {/* 1 ── Texto original */}
      <Cita>
        <p>
          En una habitación se tiene un balde con 0,5 kg de hielo y 1,5 kg de agua, en equilibrio térmico.
          Las paredes interiores son de ladrillo de 15 cm de espesor. La pared de la casa que da al exterior
          es de madera de 4 m × 3 m con un espesor de 4 cm. Tiene además un recubrimiento interior de aerogel
          con un espesor de 5 cm. Dicha pared posee una ventana de vidrio de 2 m × 1 m cuyo espesor es de
          6 mm. Si el exterior está a −20 °C.
        </p>
      </Cita>
      <Nota>
        Las consignas a), b) y c) se resumen abajo. El enunciado no da la temperatura de la habitación (sale
        del balde), ni las conductividades ni los datos del agua: se toman de tabla.
      </Nota>

      {/* 2 ── Qué es cada cosa */}
      <Seccion titulo="Qué es cada cosa">
        <TablaSimbolos filas={SIMBOLOS} />
      </Seccion>

      {/* 3 ── Qué pide */}
      <Seccion titulo="Qué pide">
        <TarjetasPide tarjetas={PIDE} />
      </Seccion>

      {/* 4 ── Datos de tabla */}
      <Seccion titulo="Datos de tabla adoptados">
        <div className="ot-tabla-wrap">
          <table className="ot-tabla pd-tabla-datos">
            <thead>
              <tr><th scope="col">Magnitud</th><th scope="col">Valor adoptado</th><th scope="col">Rango en tablas</th></tr>
            </thead>
            <tbody>
              {TABLA.map(f => (
                <tr key={f.valor + f.rango}><th scope="row">{f.mag}</th><td>{f.valor}</td><td>{f.rango}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <Nota>
          El aerogel es el único material que no figura en las tablas clásicas; 0,020 W/(m·K) es el valor típico
          de los aerogeles de sílice comerciales. La elección pesa poco: la pared opaca aporta apenas el 1,2 % de
          la pérdida total.
        </Nota>
      </Seccion>

      {/* 5 ── Suposiciones */}
      <Seccion titulo="Suposiciones">
        <Suposiciones items={SUPOSICIONES} />
      </Seccion>
    </div>
  )
}
