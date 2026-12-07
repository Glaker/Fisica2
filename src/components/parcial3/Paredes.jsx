import EjercicioLayout from '../parcial2/EjercicioLayout'
import { PaletaContext } from '../Formula'
import ParedesEnunciado from './paredes/ParedesEnunciado'
import ParedesVisual from './paredes/ParedesVisual'
import './paredes/Paredes.css'
import * as teoria from './paredes/teoria/teoriaParedes'

// Pasos de la resolución (ver formato en StepperResolucion.jsx). Fuente: resolución del grupo (PDF),
// Ejercicio 2. El Visual espera 8 pasos (índices 0 a 7).
const PASOS = [
  // ── 0 ──────────────────────────────────────────────────────────────────────
  {
    titulo: 'Dato escondido: la temperatura de la habitación',
    texto: 'El enunciado no dice a qué {{pT|temperatura}} está la habitación: la da en forma indirecta. El balde tiene hielo y agua **coexistiendo en equilibrio térmico**, y se interpreta como equilibrio con la habitación (si fuera solo entre el hielo y el agua, la habitación quedaría indeterminada).'
      + '\n\nA presión atmosférica, sólido y líquido solo coexisten en equilibrio a la {{pT|temperatura}} de fusión, 0 °C:'
      + '\n\n- Si la habitación estuviera más caliente, entraría {{pQ|calor}} al balde y el hielo se derretiría.'
      + '\n- Si estuviera más fría, saldría {{pQ|calor}} y el agua se congelaría.'
      + '\n\nQue el balde esté estable obliga a que la habitación esté a 0 °C. Ese es el salto que impulsa toda la conducción del punto (a).',
    formula: [
      '\\begin{gathered} T_{\\text{hab}} = 0\\ \\text{°C} \\\\ (\\text{hielo y agua en equilibrio a 1 atm}) \\end{gathered}',
      '\\begin{aligned} \\Delta T &= T_{\\text{hab}} - T_{\\text{ext}} = 0 - (-20) \\\\ &= \\hl{20}\\ \\text{°C} = 20\\ \\text{K} \\end{aligned}',
    ],
    simbolos: [
      { simbolo: 'T_{\\text{hab}}', significado: '{{pT|Temperatura}} de la habitación (la fija el balde)' },
      { simbolo: 'T_{\\text{ext}}', significado: '{{pT|Temperatura}} exterior = −20 °C' },
      { simbolo: '\\Delta T',       significado: 'Salto de {{pT|temperatura}} a través de la pared exterior' },
    ],
    origen: '**Ley cero:** si el balde está en equilibrio térmico con la habitación, los dos tienen la misma {{pT|temperatura}}. Eso permite pasarle a la habitación la {{pT|temperatura}} del balde.'
      + '\n\n**Por qué la coexistencia fija la temperatura:** mientras hay dos fases, el {{pQ|calor}} que entra o sale se usa para cambiar de fase (armar o romper la red del hielo), no para cambiar la {{pT|temperatura}}. A presión fija, sólido y líquido coexisten a una sola {{pT|temperatura}}: es la curva de fusión del diagrama de fases. Para el agua a 1 atm, 0 °C.'
      + '\n\n**°C o K:** las dos escalas solo están corridas 273,15, así que un salto de 20 °C es un salto de 20 K. En las fórmulas de conducción solo aparecen diferencias de {{pT|temperatura}}.',
    pregunta: {
      pregunta: '¿Cómo saben a qué {{pT|temperatura}} está la habitación si el enunciado no la da?',
      respuesta: 'Por el balde. Hielo y agua en equilibrio a presión atmosférica solo pueden estar a 0 °C. Si el balde está en equilibrio térmico con la habitación, por la ley cero la habitación también está a 0 °C. A cualquier otra {{pT|temperatura}} el balde estaría derritiéndose o congelándose, y no habría equilibrio.',
    },
  },

  // ── 1 ──────────────────────────────────────────────────────────────────────
  {
    titulo: 'Ley de Fourier y resistencia térmica',
    texto: 'La **ley de Fourier** dice que el {{pQ|calor}} va de caliente a frío, en proporción al gradiente de {{pT|temperatura}}. En régimen estacionario, con {{pk|k}} y {{pA|A}} constantes, el mismo {{pQ|Q̇}} atraviesa todo el espesor: $dT/dx$ es constante y el perfil de {{pT|temperatura}} dentro de cada capa es **una recta**.'
      + '\n\nIntegrando a lo largo del espesor {{pe|e}} aparece la **{{pR|resistencia térmica}}**, $R = e/(kA)$. La relación $\\Delta T = \\dot Q\\,R$ tiene la misma forma que la ley de Ohm de los Parciales 1 y 2:'
      + '\n\n- $\\Delta T$ hace de diferencia de potencial, $\\dot Q$ de corriente y $R$ de resistencia.'
      + '\n- **Serie** (capas una detrás de otra, como aerogel + madera): mismo $\\dot Q$, los saltos se suman.'
      + '\n- **Paralelo** (caminos distintos entre las mismas temperaturas, como pared y ventana): mismo $\\Delta T$, los $\\dot Q$ se suman.',
    formula: [
      '\\eq{fourier}{\\dot Q = -k\\,A\\,\\frac{dT}{dx}}',
      '\\dot Q = k\\,A\\,\\frac{\\Delta T}{e} \\;\\Rightarrow\\; \\eq{resist}{\\Delta T = \\dot Q\\,R \\qquad R = \\frac{e}{k\\,A}}',
      '\\eq{serie}{R_{\\text{serie}} = R_1 + R_2 \\qquad \\dot Q_{\\text{par}} = \\dot Q_1 + \\dot Q_2}',
    ],
    simbolos: [
      { simbolo: '\\dot Q',         significado: '{{pQ|Potencia calorífica}}: calor por unidad de tiempo [W]' },
      { simbolo: 'k',               significado: '{{pk|Conductividad térmica}} del material [W/(m·K)]' },
      { simbolo: 'A',               significado: '{{pA|Área}} perpendicular al flujo [m²]' },
      { simbolo: '\\frac{dT}{dx}',  significado: 'Gradiente de {{pT|temperatura}} (el signo − indica que el calor va hacia donde T baja)' },
      { simbolo: 'e',               significado: '{{pe|Espesor}} de la capa [m]' },
      { simbolo: 'R',               significado: '{{pR|Resistencia térmica}} [K/W]' },
    ],
    origen: '**Fourier sí es una ley** (experimental). Lo demás se deduce. Separando variables, $\\dot Q\\,dx = -kA\\,dT$; integrando de $0$ a $e$ con $\\dot Q$ constante: $\\dot Q\\,e = kA\\,(T_1 - T_2)$, o sea $\\Delta T = \\dot Q\\,e/(kA)$.'
      + '\n\n**Serie:** en estacionario la interfase entre dos capas no puede acumular energía (si no, su {{pT|temperatura}} cambiaría), así que el $\\dot Q$ que entra por una capa sale por la otra. Los saltos se suman: $\\Delta T = \\dot Q R_1 + \\dot Q R_2 = \\dot Q (R_1 + R_2)$.'
      + '\n\n**Paralelo:** las dos ramas tienen las mismas {{pT|temperaturas}} en los extremos, y la energía total es la suma: $\\dot Q = \\Delta T/R_1 + \\Delta T/R_2$.'
      + '\n\n**Con Ohm:** la resistencia eléctrica de un conductor es $R = \\rho L/A$, la misma forma que $R = e/(kA)$: el espesor hace de largo y $1/k$ de resistividad.',
    pregunta: {
      pregunta: '¿Por qué el perfil de {{pT|temperatura}} dentro de una capa es lineal?',
      respuesta: 'Porque en régimen estacionario el mismo {{pQ|Q̇}} atraviesa cada sección (si no, alguna franja acumularía energía y su {{pT|temperatura}} cambiaría). Con {{pk|k}} y {{pA|A}} constantes, Fourier da dT/dx = −Q̇/(kA), una pendiente constante. Si {{pk|k}} dependiera de la temperatura, o el área cambiara con x (un caño, una esfera), el perfil ya no sería recto.',
    },
  },

  // ── 2 ──────────────────────────────────────────────────────────────────────
  {
    titulo: '(a) Pared opaca: aerogel y madera en serie',
    texto: '**Áreas.** La pared mide 4 m × 3 m = 12 m². La ventana ocupa 2 m × 1 m = 2 m², y el aerogel no la cubre: la parte opaca (aerogel + madera) tiene {{pA|A}} = 10 m².'
      + '\n\nLas dos capas están una detrás de la otra, así que van **en serie**: el mismo {{pQ|calor}} pasa por las dos y las {{pR|resistencias}} se suman.'
      + '\n\nEl aerogel aporta 5/6 de la {{pR|resistencia}}, así que se lleva 5/6 del salto: 16,7 de los 20 °C. Es como un divisor de tensión.',
    formula: [
      'R_{\\text{aerogel}} = \\frac{0{,}05}{0{,}020 \\cdot 10} = 0{,}250\\ \\text{K/W}',
      'R_{\\text{madera}} = \\frac{0{,}04}{0{,}08 \\cdot 10} = 0{,}050\\ \\text{K/W}',
      '\\eq{serie}{R_{\\text{opaca}} = R_{\\text{aerogel}} + R_{\\text{madera}}} = \\hl{0{,}300}\\ \\text{K/W}',
      '\\dot Q_{\\text{opaca}} = \\frac{\\Delta T}{R_{\\text{opaca}}} = \\frac{20}{0{,}300} = \\hl{66{,}7}\\ \\text{W}',
      '\\Delta T_{\\text{aerogel}} = \\dot Q\\,R_{\\text{aerogel}} = 16{,}7\\ \\text{°C}',
      '\\Delta T_{\\text{madera}} = \\dot Q\\,R_{\\text{madera}} = 3{,}3\\ \\text{°C}',
    ],
    simbolos: [
      { simbolo: 'R_{\\text{aerogel}}', significado: '{{pR|Resistencia}} de los 5 cm de aerogel sobre 10 m²' },
      { simbolo: 'R_{\\text{madera}}',  significado: '{{pR|Resistencia}} de los 4 cm de madera sobre 10 m²' },
      { simbolo: 'R_{\\text{opaca}}',   significado: '{{pR|Resistencia}} de la rama opaca (serie)' },
      { simbolo: '\\dot Q_{\\text{opaca}}', significado: '{{pQ|Calor}} por segundo que sale por la parte opaca' },
    ],
    origen: '**Por qué el aerogel aísla tanto:** es un sólido de sílice con más del 90 % de poros diminutos llenos de aire. Los poros son tan chicos que el aire casi no puede moverse (no hay convección), y la parte sólida es una red muy fina que conduce poco. Por eso su {{pk|k}} (0,020) es incluso menor que la del aire quieto (≈ 0,025 W/(m·K)).'
      + '\n\n**Temperatura de la interfase aerogel | madera:** $T = 0 - \\dot Q\\,R_{\\text{aerogel}} = -16{,}7$ °C. Dentro de cada capa el perfil es lineal, pero con distinta pendiente: la pendiente es $\\dot Q/(kA)$, mayor donde {{pk|k}} es menor.',
    pregunta: {
      pregunta: '¿Por qué en una serie el salto de {{pT|temperatura}} se reparte en proporción a las {{pR|resistencias}}?',
      respuesta: 'Porque el mismo {{pQ|Q̇}} atraviesa todas las capas y en cada una ΔT = Q̇·R. La capa con más {{pR|resistencia}} se lleva más salto, igual que en un divisor de tensión. Acá el aerogel tiene 5 veces la {{pR|resistencia}} de la madera y se lleva 16,7 de los 20 °C.',
    },
  },

  // ── 3 ──────────────────────────────────────────────────────────────────────
  {
    titulo: '(a) Ventana y pérdida total: ramas en paralelo',
    texto: 'La ventana es otro camino entre las mismas dos {{pT|temperaturas}}: está **en paralelo** con la pared opaca. Las dos ramas tienen el mismo $\\Delta T$ y los {{pQ|calores}} se suman.'
      + '\n\n**Observación para la defensa:** la ventana aporta el **98,8 %** de la pérdida ocupando solo el 17 % de la superficie. Su {{pR|resistencia}} es 80 veces menor que la de la pared opaca, por dos razones que se suman:'
      + '\n\n- el vidrio es mal aislante: {{pk|k}} = 0,8 contra 0,020 del aerogel;'
      + '\n- además es finísimo: 6 mm contra 9 cm de aislación.'
      + '\n\nComo $R = e/(kA)$, los dos factores la hacen caer. Por eso el valor que se adopte para el aerogel casi no cambia el total (en el gráfico se puede mover).',
    formula: [
      'R_{\\text{vidrio}} = \\frac{0{,}006}{0{,}80 \\cdot 2} = \\hl{0{,}00375}\\ \\text{K/W}',
      '\\dot Q_{\\text{ventana}} = \\frac{20}{0{,}00375} = \\hl{5333{,}3}\\ \\text{W}',
      '\\eq{serie}{\\dot Q_{\\text{total}} = \\dot Q_{\\text{opaca}} + \\dot Q_{\\text{ventana}}}',
      '\\dot Q_{\\text{total}} = 66{,}7 + 5333{,}3 = \\hl{5400}\\ \\text{W}',
      '\\frac{\\dot Q_{\\text{ventana}}}{\\dot Q_{\\text{total}}} = 98{,}8\\ \\% \\qquad \\frac{A_{\\text{ventana}}}{A_{\\text{pared}}} = 17\\ \\%',
    ],
    simbolos: [
      { simbolo: 'R_{\\text{vidrio}}',       significado: '{{pR|Resistencia}} de los 6 mm de vidrio sobre 2 m²' },
      { simbolo: '\\dot Q_{\\text{ventana}}', significado: '{{pQ|Calor}} por segundo que sale por la ventana' },
      { simbolo: '\\dot Q_{\\text{total}}',   significado: 'Pérdida total hacia el exterior: ≈ 5,4 kW' },
    ],
    origen: '**Con la {{pR|resistencia}} equivalente da lo mismo:** $\\frac{1}{R_{\\text{eq}}} = \\frac{1}{0{,}300} + \\frac{1}{0{,}00375}$, $R_{\\text{eq}} = 0{,}00370$ K/W y $\\dot Q = 20/0{,}00370 = 5400$ W. Sumar los {{pQ|calores}} de cada rama es más directo y muestra cuánto aporta cada una.'
      + '\n\n**En paralelo manda la rama de menor {{pR|resistencia}}:** $R_{\\text{eq}}$ queda por debajo de la menor de las dos (0,00370 < 0,00375). La pared opaca casi no cuenta.'
      + '\n\n**Por metro cuadrado la diferencia es mayor todavía:** $R \\cdot A$ vale 3,0 m²·K/W en la pared opaca y 0,0075 en el vidrio, 400 veces menos. Que la ventana tenga 5 veces menos {{pA|área}} lo compensa solo en parte (queda en 80).',
    pregunta: {
      pregunta: 'Si quisieran aislar mejor esta habitación, ¿qué cambiarían primero y por qué?',
      respuesta: 'La ventana. En paralelo manda la rama de menor {{pR|resistencia}}: por ahí se va el 98,8 % del {{pQ|calor}}. Aunque la pared opaca fuera un aislante perfecto se ahorraría solo el 1,2 %. Un doble vidrio, que encierra una capa de aire entre dos vidrios, aumenta mucho la {{pR|resistencia}} de la ventana.',
    },
  },

  // ── 4 ──────────────────────────────────────────────────────────────────────
  {
    titulo: '(b) Temperatura de las habitaciones lindantes',
    texto: 'La habitación se mantiene a 0 °C en régimen estacionario. Para que su {{pT|temperatura}} no baje, todo el {{pQ|calor}} que pierde hacia el exterior tiene que **entrar desde las vecinas** por las paredes de ladrillo (piso y techo adiabáticos). Por conservación de la energía:'
      + '\n\n$\\dot Q_{\\text{ladrillo}} = \\dot Q_{\\text{exterior}} = 5400$ W, y la vecina tiene que estar más caliente en $\\Delta T = \\dot Q\\,R_{\\text{ladrillo}}$.'
      + '\n\n**Limitación del enunciado:** da el espesor del ladrillo (15 cm) pero no la superficie de las paredes interiores. Hipótesis: planta de 4 m × 4 m y 3 m de alto, así las otras tres paredes son interiores y suman {{pA|A}} = 36 m². Como el resultado depende de ese dato, va la sensibilidad.',
    formula: [
      '\\eq{balance}{\\dot Q_{\\text{ladrillo}} = \\dot Q_{\\text{exterior}}} = 5400\\ \\text{W}',
      '\\begin{aligned} T_{\\text{vec}} &= T_{\\text{hab}} + \\dot Q\\,\\frac{e_{\\text{lad}}}{k_{\\text{lad}}\\,A} \\\\ &= 0 + \\frac{5400 \\cdot 0{,}15}{0{,}80 \\cdot 36} \\\\ &= \\hl{28{,}1}\\ \\text{°C} \\end{aligned}',
      '\\begin{array}{r|c|c} A\\ [\\text{m}^2] & R\\ [\\text{K/W}] & T_{\\text{vec}}\\ [\\text{°C}] \\\\ \\hline 12 & 0{,}01563 & 84{,}4 \\\\ 24 & 0{,}00781 & 42{,}2 \\\\ 36 & 0{,}00521 & \\hl{28{,}1} \\\\ 52 & 0{,}00361 & 19{,}5 \\end{array}',
    ],
    simbolos: [
      { simbolo: 'T_{\\text{vec}}',  significado: '{{pT|Temperatura}} de las habitaciones lindantes' },
      { simbolo: 'e_{\\text{lad}}',  significado: '{{pe|Espesor}} del ladrillo = 0,15 m' },
      { simbolo: 'k_{\\text{lad}}',  significado: '{{pk|Conductividad}} del ladrillo = 0,80 W/(m·K)' },
      { simbolo: 'A',               significado: '{{pA|Área}} de paredes interiores (hipótesis: 36 m²)' },
    ],
    origen: '**El balance es el primer principio** aplicado a la habitación (aire + balde) por unidad de tiempo: $dU/dt = \\dot Q_{\\text{entra}} - \\dot Q_{\\text{sale}}$, sin trabajo. En estacionario nada cambia (ni la {{pT|temperatura}} del aire ni la cantidad de hielo del balde), así que $dU/dt = 0$ y lo que entra es igual a lo que sale.'
      + '\n\n**Por qué el número sale alto:** 28 °C no es disparatado para una habitación calefaccionada, pero sale grande porque los 5400 W están sobreestimados por el modelo de conducción pura (último paso). Con una pérdida realista, el salto a través del ladrillo sería de pocos grados.'
      + '\n\n**Las filas de la tabla:** 12 m² es una sola pared interior, 24 m² dos paredes, 36 m² las tres (hipótesis) y 52 m² las tres más un techo de 4 × 4 que tampoco fuera adiabático.',
    pregunta: {
      pregunta: '¿Qué pasaría si las habitaciones vecinas estuvieran más frías que lo calculado?',
      respuesta: 'Entraría menos {{pQ|calor}} del que sale y la habitación perdería energía neta. Primero se notaría en el balde: el agua empezaría a congelarse y, mientras quede agua, la {{pT|temperatura}} se sostiene en 0 °C (el calor latente funciona como reserva). Cuando se congele todo, la {{pT|temperatura}} bajaría hasta un nuevo estado estacionario.',
    },
  },

  // ── 5 ──────────────────────────────────────────────────────────────────────
  {
    titulo: '(c) ¿Se congela el balde?',
    texto: 'Sí, completamente. Al romperse la calefacción, la casa se equilibra con el exterior: el estado final de todo el sistema es **−20 °C**.'
      + '\n\nA presión atmosférica, por debajo de 0 °C la fase estable del agua es el **sólido**: el agua líquida no puede existir en equilibrio a −20 °C. El estado final del balde es toda la masa, 0,5 + 1,5 = 2,0 kg, convertida en hielo a −20 °C.',
    formula: [
      '\\begin{aligned} T_{\\text{final}} &= T_{\\text{ext}} = -20\\ \\text{°C} \\\\ &< T_{\\text{fusión}}\\,(1\\ \\text{atm}) = 0\\ \\text{°C} \\end{aligned}',
      'm_{\\text{hielo}}^{\\text{final}} = 0{,}5 + 1{,}5 = \\hl{2{,}0}\\ \\text{kg} \\quad \\text{a } {-20}\\ \\text{°C}',
    ],
    simbolos: [
      { simbolo: 'T_{\\text{final}}',   significado: '{{pT|Temperatura}} final del balde: la del exterior' },
      { simbolo: 'T_{\\text{fusión}}',  significado: '{{pT|Temperatura}} de fusión del agua a 1 atm = 0 °C' },
      { simbolo: 'm',                   significado: '{{pm|Masa}} [kg]' },
    ],
    origen: '**Diagrama de fases:** en el plano P–T cada región tiene una sola fase estable, y sobre las líneas coexisten dos. A 1 atm, el agua es sólida por debajo de 0 °C, líquida entre 0 y 100 °C y vapor por encima. Las tres fases coexisten solo en el punto triple (0,01 °C; 611 Pa).'
      + '\n\n**Por qué termina a −20 °C y no a 0 °C:** mientras el balde esté más caliente que el ambiente sigue perdiendo {{pQ|calor}}. Se detiene recién en equilibrio térmico con la casa, que a su vez se equilibró con el exterior (ley cero).'
      + '\n\n**Sobreenfriamiento:** el agua líquida puede quedar por debajo de 0 °C sin congelarse si no hay dónde empezar a formar cristales, pero es un estado metaestable, no de equilibrio. En este balde ya hay hielo, que sirve de semilla: el agua se congela a 0 °C.',
    pregunta: {
      pregunta: '¿Puede existir agua líquida por debajo de 0 °C?',
      respuesta: 'Sí, pero no en equilibrio. Agua muy pura y quieta puede sobreenfriarse varios grados bajo cero (metaestable): cualquier perturbación o un cristal de hielo la congela de golpe. Además, a presiones mayores que 1 atm el agua funde un poco por debajo de 0 °C, porque su línea de fusión tiene pendiente negativa (el hielo es menos denso que el líquido).',
    },
  },

  // ── 6 ──────────────────────────────────────────────────────────────────────
  {
    titulo: '(c) Energía extraída: Q = ΔH',
    texto: 'El balde pasa de 0,5 kg de hielo + 1,5 kg de agua a 0 °C, a 2,0 kg de hielo a −20 °C, todo a presión atmosférica. **A presión constante, el {{pQ|calor}} es igual a la variación de {{pH|entalpía}}**, $Q = \\Delta H$, y la {{pH|entalpía}} sí es función de estado. Por eso el resultado no depende del camino y se calcula en las dos etapas más cómodas.'
      + '\n\n**Ojo: el {{pQ|calor}} en general NO es función de estado.** Lo que permite elegir el camino es que acá coincide con $\\Delta H$. En el Otto, el gas vuelve al mismo estado y aun así el {{pQ|calor}} neto es 615,9 kJ.'
      + '\n\n1. **Solidificación a 0 °C:** el hielo ya está sólido, solo cambia de fase el agua. Es a {{pT|temperatura}} constante, así que no interviene ningún {{pc|c}}.'
      + '\n2. **Enfriamiento del hielo de 0 °C a −20 °C:** ahora toda la masa es hielo y se enfría sin cambiar de fase.',
    formula: [
      '\\eq{entalpia}{Q_P = \\Delta H} \\qquad H = U + PV',
      '\\eq{latente}{Q_1 = m_{\\text{agua}}\\,L_f} = 1{,}5 \\cdot 334 = \\hl{501{,}0}\\ \\text{kJ}',
      '\\eq{sensible}{Q_2 = m\\,c_{\\text{hielo}}\\,\\Delta T} = 2{,}0 \\cdot 2090 \\cdot 20 = \\hl{83{,}6}\\ \\text{kJ}',
      '\\Delta H_{\\text{balde}} = -(501{,}0 + 83{,}6) = -584{,}6\\ \\text{kJ}',
      '\\Rightarrow\\; \\text{se extraen } \\hl{584{,}6\\ \\text{kJ}} \\approx 140\\ \\text{kcal}',
    ],
    simbolos: [
      { simbolo: 'H',                 significado: '{{pH|Entalpía}}, H = U + PV [J]' },
      { simbolo: 'Q_P',               significado: '{{pQ|Calor}} intercambiado a presión constante [J]' },
      { simbolo: 'L_f',               significado: '{{pL|Calor latente de fusión}} = 334 kJ/kg' },
      { simbolo: 'c_{\\text{hielo}}',  significado: '{{pc|Calor específico}} del hielo = 2090 J/(kg·K)' },
      { simbolo: 'm',                 significado: '{{pm|Masa}}: 1,5 kg de agua en la etapa 1; 2,0 kg de hielo en la etapa 2' },
    ],
    origen: '**$Q_P = \\Delta H$ se deduce del primer principio.** A presión constante el trabajo de expansión es $W = \\int P\\,dV = P\\,\\Delta V$. Entonces $Q = \\Delta U + P\\Delta V = \\Delta(U + PV) = \\Delta H$. Solo pide presión constante (y que el único trabajo sea el de expansión). $H$ es función de estado porque $U$, $P$ y $V$ lo son.'
      + '\n\n**$Q = mL_f$:** el {{pL|calor latente}} es la energía por kilogramo para cambiar de fase a {{pT|temperatura}} constante; en la solidificación sale del agua. **$Q = mc\\Delta T$:** es la definición de {{pc|calor específico}} (calor sensible), válida si no hay cambio de fase.'
      + '\n\n**El 86 % se va en el cambio de fase:** congelar 1,5 kg de agua cuesta 6 veces más que enfriar después 2 kg de hielo 20 grados. El calor latente del agua es enorme frente al sensible.'
      + '\n\n**Otro camino da lo mismo:** si el agua primero se sobreenfriara hasta −20 °C y recién ahí solidificara, las dos etapas cambian (146,5 + 438,1 kJ) pero la suma es la misma, 584,6 kJ (se ve en el gráfico).',
    pregunta: {
      pregunta: 'Si el {{pQ|calor}} no es función de estado, ¿por qué pueden elegir el camino para calcularlo?',
      respuesta: 'Porque todo pasa a presión constante, y en ese caso Q = ΔH. La {{pH|entalpía}} sí es función de estado: su variación depende solo del estado inicial y del final. Por eso se puede calcular por el camino más cómodo (primero congelar a 0 °C, después enfriar el hielo). Si la presión cambiara, Q dependería del camino y no se podría hacer esto.',
    },
  },

  // ── 7 ──────────────────────────────────────────────────────────────────────
  {
    titulo: 'Limitaciones del modelo: películas de aire',
    texto: 'El cálculo de (a) es correcto **dentro del modelo** que pide el enunciado, conducción pura, pero da 2667 W/m² por la ventana. Una ventana real de vidrio simple pierde unos 115 W/m² con el mismo salto de 20 °C: unas **23 veces menos**.'
      + '\n\nNo es un error de cuenta, es una hipótesis. Entre el aire y cada cara del vidrio hay una **película de aire quieto** que transfiere {{pQ|calor}} por convección y radiación. Esas dos películas tienen mucha más {{pR|resistencia}} que los 6 mm de vidrio.'
      + '\n\nCon coeficientes típicos, $h_{\\text{int}} \\approx 8$ y $h_{\\text{ext}} \\approx 25$ W/(m²·K):'
      + '\n\n- la ventana pasa de 0,00375 a **0,086 K/W**;'
      + '\n- haciendo lo mismo en la pared opaca, la pérdida total cae de 5400 W a **unos 295 W**;'
      + '\n- el salto a través del ladrillo de (b) sería de **1,5 °C** (unos 3,6 °C con las películas de las dos caras del ladrillo).'
      + '\n\nSe entrega lo que pide el enunciado, con conducción pura, y se deja asentada la diferencia: el modelo sirve para practicar serie y paralelo, no para dimensionar una calefacción.',
    formula: [
      '\\dot Q = h\\,A\\,(T_{\\text{sup}} - T_{\\text{aire}}) \\;\\Rightarrow\\; R_{\\text{película}} = \\frac{1}{h\\,A}',
      '\\begin{aligned} R_{\\text{ventana}} &= \\frac{1}{8 \\cdot 2} + 0{,}00375 + \\frac{1}{25 \\cdot 2} \\\\ &= \\hl{0{,}086}\\ \\text{K/W} \\end{aligned}',
      '\\dot Q_{\\text{total}} \\approx \\hl{295}\\ \\text{W} \\;\\Rightarrow\\; \\Delta T_{\\text{ladrillo}} \\approx 1{,}5\\ \\text{°C}',
    ],
    simbolos: [
      { simbolo: 'h',                    significado: '{{ph|Coeficiente de película}} (convección + radiación) [W/(m²·K)]' },
      { simbolo: 'T_{\\text{sup}}',       significado: '{{pT|Temperatura}} de la superficie del vidrio o de la pared' },
      { simbolo: 'R_{\\text{película}}',  significado: '{{pR|Resistencia}} de la capa de aire pegada a la superficie [K/W]' },
    ],
    origen: '**$\\dot Q = hA\\Delta T$ es la ley de enfriamiento de Newton:** no es una ley fundamental sino una forma de escribir el resultado, y toda la física (movimiento del aire, viento, geometría) queda dentro de {{ph|h}}. Afuera {{ph|h}} es mayor porque el viento renueva el aire (convección forzada).'
      + '\n\n**La radiación entra en {{ph|h}} linealizada:** Stefan-Boltzmann da $\\dot Q = \\varepsilon\\sigma A (T_1^4 - T_2^4)$, con $T$ en kelvin. Para saltos chicos es casi lineal en $\\Delta T$, con un coeficiente $4\\varepsilon\\sigma T^3 \\approx 4$ W/(m²·K) cerca de 0 °C: una parte importante de los 8 del lado interior.'
      + '\n\n**Por qué pesa tanto la película interior:** $1/(8 \\cdot 2) = 0{,}0625$ K/W, unas 17 veces la {{pR|resistencia}} del vidrio. Con películas, casi todo el salto queda en el aire: la cara interior del vidrio está a unos −14,5 °C y el vidrio en sí solo se lleva 0,9 °C.',
    pregunta: {
      pregunta: '¿Por qué el aire quieto pegado al vidrio aísla más que el propio vidrio?',
      respuesta: 'Porque el aire conduce muy mal ({{pk|k}} ≈ 0,025 W/(m·K), unas 30 veces menos que el vidrio) y cerca de la superficie casi no se mueve. El {{pQ|calor}} tiene que atravesar esa capa por conducción, convección lenta y radiación, y esa {{pR|resistencia}} es mucho mayor que la de 6 mm de vidrio. Es la misma idea del doble vidrio: encerrar una capa de aire quieto.',
    },
  },
]

// Símbolo → color (ver .mc-p* en paredes/Paredes.css)
const PALETA = { T: 'pT', Q: 'pQ', R: 'pR', k: 'pk', e: 'pe', A: 'pA', H: 'pH', L: 'pL', c: 'pc', m: 'pm', h: 'ph' }

// Ecuaciones con color propio (el orden define el color). Ver \\eq{...} en las fórmulas.
const ECUACIONES = {
  fourier:   { label: 'Ley de Fourier',        tex: '\\dot Q = -k\\,A\\,\\frac{dT}{dx}' },
  resist:    { label: 'Resistencia térmica',   tex: 'R = \\frac{e}{k\\,A} \\qquad \\Delta T = \\dot Q\\,R' },
  serie:     { label: 'Serie y paralelo',      tex: '\\begin{gathered} R_{\\text{serie}} = R_1 + R_2 \\\\ \\dot Q_{\\text{par}} = \\dot Q_1 + \\dot Q_2 \\end{gathered}' },
  balance:   { label: 'Balance estacionario',  tex: '\\dot Q_{\\text{entra}} = \\dot Q_{\\text{sale}}' },
  entalpia:  { label: 'Entalpía',              tex: 'Q_P = \\Delta H' },
  latente:   { label: 'Cambio de fase',        tex: 'Q = m\\,L_f' },
  sensible:  { label: 'Calor sensible',        tex: 'Q = m\\,c\\,\\Delta T' },
}

// Parcial 3 · Ejercicio 2: conducción en paredes en serie y en paralelo, y balde con cambio de fase
export default function Paredes() {
  return (
    <PaletaContext.Provider value={PALETA}>
      <EjercicioLayout
        enunciado={<ParedesEnunciado />}
        pasos={PASOS}
        ecuaciones={ECUACIONES}
        Visual={ParedesVisual}
        teoria={{ secciones: teoria.SECCIONES, preguntas: teoria.PREGUNTAS }}
      />
    </PaletaContext.Provider>
  )
}
