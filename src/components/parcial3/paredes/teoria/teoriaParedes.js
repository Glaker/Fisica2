// Teoría y preguntas del ejercicio 2 del Parcial 3 (paredes, ventana y balde).
// Formato de cada sección y pregunta: ver TeoriaApunte.jsx (parcial2/teoria).
// enElParcial.paso es el número de paso (1-based) de la Resolución.

export const SECCIONES = [
  {
    id: 'ley-cero',
    titulo: 'Ley cero y equilibrio térmico',
    formula: ['\\mathsf{A} \\sim \\mathsf{C} \\;\\wedge\\; \\mathsf{B} \\sim \\mathsf{C} \\;\\Rightarrow\\; \\mathsf{A} \\sim \\mathsf{B}'],
    queDice: 'Si dos cuerpos están cada uno en equilibrio térmico con un tercero, están en equilibrio entre sí. Equilibrio térmico quiere decir que, puestos en contacto, no intercambian {{pQ|calor}}: tienen la misma {{pT|temperatura}}.',
    deDondeViene: 'Es un principio basado en la experiencia. Se lo llamó "cero" porque se reconoció después de los otros dos, pero es el que les da sentido: define la {{pT|temperatura}} como la propiedad que comparten los cuerpos en equilibrio, y justifica el termómetro (el tercer cuerpo C).',
    cuandoSirve: 'Cada vez que se dice "está en equilibrio con" para pasar una {{pT|temperatura}} de un cuerpo a otro. En estado estacionario no hay equilibrio entre los extremos de una pared: hay un flujo constante de {{pQ|calor}}, y las {{pT|temperaturas}} se mantienen porque algo las sostiene (la calefacción, el exterior).',
    enElParcial: { texto: 'El balde (hielo + agua) está en equilibrio con la habitación: la habitación está a 0 °C y el salto a través de la pared exterior es de 20 °C.', paso: 1 },
  },
  {
    id: 'calor-temperatura',
    titulo: 'Calor, temperatura y energía interna',
    formula: ['\\Delta U = Q - W'],
    queDice: 'Son tres cosas distintas. La **{{pT|temperatura}}** es una propiedad del estado: mide la energía cinética media de las moléculas. La **energía interna** $U$ es toda la energía microscópica del sistema: también es una propiedad del estado. El **{{pQ|calor}}** no es algo que el cuerpo "tiene": es energía en tránsito, que pasa de un cuerpo a otro por diferencia de {{pT|temperatura}}.',
    deDondeViene: 'Durante mucho tiempo se pensó el {{pQ|calor}} como un fluido (el "calórico"). Joule mostró que se puede subir la {{pT|temperatura}} del agua con trabajo mecánico en lugar de calor: los dos son formas de transferir energía, y el primer principio los pone en la misma cuenta.',
    cuandoSirve: 'Para no confundir: un cuerpo puede recibir {{pQ|calor}} sin cambiar de {{pT|temperatura}} (en un cambio de fase la energía interna cambia y la {{pT|temperatura}} no), y puede cambiar de {{pT|temperatura}} sin recibir {{pQ|calor}} (compresión adiabática). Ni el {{pQ|calor}} ni el trabajo son funciones de estado: dependen del camino.',
    enElParcial: { texto: 'En el balde, mientras el agua se congela sale calor y la temperatura se queda en 0 °C: baja la energía interna, no la temperatura.', paso: 7 },
  },
  {
    id: 'calorimetria',
    titulo: 'Calorimetría: calor específico y capacidad calorífica',
    formula: ['Q = m\\,c\\,\\Delta T', 'C = m\\,c \\;\\Rightarrow\\; Q = C\\,\\Delta T'],
    queDice: 'El **{{pc|calor específico}}** $c$ es el {{pQ|calor}} necesario para subir 1 K la {{pT|temperatura}} de 1 kg de una sustancia: es propio del material. La **capacidad calorífica** $C = mc$ es la del objeto entero: depende de cuánto material hay. Agua líquida: $c \\approx 4186$ J/(kg·K); hielo: $c \\approx 2090$ J/(kg·K).',
    deDondeViene: '$c$ es una definición, medida experimentalmente. Que el agua tenga un $c$ tan alto viene de los puentes de hidrógeno: parte de la energía que recibe se va en ellos y no en agitar las moléculas. En un calorímetro aislado la suma de los {{pQ|calores}} es cero: lo que pierden unos cuerpos lo ganan los otros.',
    cuandoSirve: 'Para el calor **sensible**: cuando la {{pT|temperatura}} cambia sin cambio de fase. Si hay cambio de fase hay que separar las etapas y usar $Q = mL$ en la que ocurre a {{pT|temperatura}} constante. Para sólidos y líquidos casi no hay diferencia entre $c$ a presión y a volumen constante; para gases sí (Mayer).',
    enElParcial: { texto: 'Enfriar los 2,0 kg de hielo de 0 a −20 °C: Q₂ = 2,0 · 2090 · 20 = 83,6 kJ. La capacidad calorífica del balde no se incluye porque el enunciado no da su masa ni su material.', paso: 7 },
  },
  {
    id: 'cambio-fase',
    titulo: 'Cambio de fase y calor latente',
    formula: ['Q = m\\,L', 'L_f(\\text{agua}) = 334\\ \\text{kJ/kg}'],
    queDice: 'En un cambio de fase la sustancia absorbe o cede {{pQ|calor}} **a {{pT|temperatura}} constante**. El {{pL|calor latente}} $L$ es la energía por kilogramo para cambiar de fase: de fusión (sólido ↔ líquido) o de vaporización (líquido ↔ vapor). Al fundir se absorbe $mL_f$; al solidificar se cede la misma cantidad.',
    deDondeViene: 'La energía no va a la agitación de las moléculas (la {{pT|temperatura}}) sino a armar o romper la estructura: en el hielo, las moléculas están fijas en una red unida por puentes de hidrógeno; al fundir hay que romper parte de esos enlaces. Por eso es "latente": está escondida en la estructura y no se nota en el termómetro.',
    cuandoSirve: 'Siempre que haya cambio de fase. La {{pT|temperatura}} queda fija mientras coexisten las dos fases, a presión fija. Por eso un baño de hielo y agua es un termostato natural a 0 °C, y por eso el balde fija la temperatura de la habitación.',
    enElParcial: { texto: 'Solidificar 1,5 kg de agua: Q₁ = 1,5 · 334 = 501,0 kJ, el 86 % de toda la energía extraída.', paso: 7 },
  },
  {
    id: 'diagrama-fases',
    titulo: 'Diagrama de fases del agua',
    formula: ['T_{\\text{triple}} = 0{,}01\\ \\text{°C} \\qquad P_{\\text{triple}} = 611\\ \\text{Pa}'],
    queDice: 'En el plano P–T cada región tiene una fase estable (sólido, líquido, vapor) y sobre las líneas coexisten dos. Las tres líneas se juntan en el **punto triple**, el único estado donde coexisten las tres fases. La línea líquido–vapor termina en el **punto crítico**, más allá del cual no hay diferencia entre líquido y gas.',
    deDondeViene: 'Es experimental. Lo raro del agua es que su línea de fusión tiene pendiente negativa: el hielo es menos denso que el agua líquida (por eso flota), y al aumentar la presión se favorece la fase más densa, el líquido. Por eso, a más presión, el hielo funde un poco por debajo de 0 °C.',
    cuandoSirve: 'Para saber qué fase hay en equilibrio a cierta P y T. **Sobreenfriamiento:** el agua puede quedar líquida por debajo de 0 °C si no hay dónde empezar a formar cristales; es un estado metaestable, que se congela de golpe ante una perturbación o una semilla de hielo. No es equilibrio.',
    enElParcial: { texto: 'A 1 atm y −20 °C la fase estable es el sólido: el balde se congela entero. Como ya tiene hielo, no puede sobreenfriarse.', paso: 6 },
  },
  {
    id: 'fourier',
    titulo: 'Conducción y ley de Fourier',
    formula: ['\\dot Q = -k\\,A\\,\\frac{dT}{dx}'],
    queDice: 'En la conducción el {{pQ|calor}} pasa de molécula a molécula sin que el material se mueva. El flujo es proporcional al {{pA|área}} y al gradiente de {{pT|temperatura}}, y va hacia donde la {{pT|temperatura}} baja (por eso el signo −). La {{pk|conductividad}} $k$ mide qué tan bien conduce el material.',
    deDondeViene: 'Es una ley experimental, como la de Ohm. Microscópicamente, las moléculas más agitadas le pasan energía a sus vecinas por choques; en los metales, los electrones libres la transportan muy rápido (por eso los buenos conductores eléctricos también conducen bien el {{pQ|calor}}).',
    cuandoSirve: 'En sólidos y en fluidos quietos. Valores típicos en W/(m·K): cobre ≈ 400, vidrio ≈ 0,8, ladrillo ≈ 0,8, madera ≈ 0,1, aire quieto ≈ 0,025, aerogel ≈ 0,02. En estacionario con {{pk|k}} y {{pA|A}} constantes, el perfil de {{pT|temperatura}} en cada capa es lineal.',
    enElParcial: { texto: 'En la pared opaca el perfil cae 16,7 °C en el aerogel y 3,3 °C en la madera, lineal en cada capa. En el vidrio caen los 20 °C en 6 mm.', paso: 3 },
  },
  {
    id: 'resistencia',
    titulo: 'Resistencia térmica: serie y paralelo',
    formula: ['R = \\frac{e}{k\\,A} \\qquad \\Delta T = \\dot Q\\,R', 'R_{\\text{serie}} = R_1 + R_2 \\qquad \\frac{1}{R_{\\text{par}}} = \\frac{1}{R_1} + \\frac{1}{R_2}'],
    queDice: 'Integrando Fourier a lo largo de una capa queda $\\Delta T = \\dot Q\\,R$, con la misma forma que la ley de Ohm: $\\Delta T$ hace de tensión, $\\dot Q$ de corriente y $R$ de resistencia. Capas una detrás de otra van **en serie** (mismo $\\dot Q$, los $\\Delta T$ se suman). Caminos distintos entre las mismas temperaturas van **en paralelo** (mismo $\\Delta T$, los $\\dot Q$ se suman).',
    deDondeViene: 'Se deduce de Fourier y de la conservación de la energía en estacionario: una interfase no puede acumular energía, así que en serie el mismo $\\dot Q$ atraviesa todas las capas. Es la misma estructura que la resistencia eléctrica $R = \\rho L/A$: el espesor hace de largo y $1/k$ de resistividad.',
    cuandoSirve: 'Para paredes compuestas en régimen estacionario. En serie, el salto se reparte en proporción a las {{pR|resistencias}} (como un divisor de tensión). En paralelo, manda la rama de menor {{pR|resistencia}}: la equivalente queda por debajo de la menor. Las películas de aire se agregan como resistencias $1/(hA)$ en serie.',
    enElParcial: { texto: 'Rama opaca: 0,250 + 0,050 = 0,300 K/W → 66,7 W. Ventana: 0,00375 K/W → 5333,3 W. Total en paralelo: 5400 W.', paso: 4 },
  },
  {
    id: 'conveccion',
    titulo: 'Convección y coeficiente de película',
    formula: ['\\dot Q = h\\,A\\,(T_{\\text{sup}} - T_{\\text{fluido}})', 'R_{\\text{película}} = \\frac{1}{h\\,A}'],
    queDice: 'En la convección el {{pQ|calor}} lo transporta el movimiento del fluido: el aire que se calienta junto a una superficie se vuelve menos denso y sube (convección natural), o lo arrastra el viento o un ventilador (forzada). El **{{ph|coeficiente de película}}** $h$ resume todo eso en un número.',
    deDondeViene: '$\\dot Q = hA\\Delta T$ es la ley de enfriamiento de Newton: es empírica, y {{ph|h}} depende de la geometría, del fluido y de su velocidad. Junto a toda superficie queda una capa delgada de fluido casi quieto, por donde el {{pQ|calor}} pasa por conducción: ahí está la mayor parte de la resistencia.',
    cuandoSirve: 'Para la transferencia entre una superficie y un fluido. Valores típicos en W/(m²·K): aire quieto en interiores ≈ 5 a 10, aire exterior con viento ≈ 20 a 30, agua ≈ cientos o miles. En una pared se suman en serie con la conducción.',
    enElParcial: { texto: 'Con $h_{\\text{int}} \\approx 8$ y $h_{\\text{ext}} \\approx 25$ W/(m²·K), la ventana pasa de 0,00375 a 0,086 K/W y la pérdida total cae de 5400 W a unos 295 W.', paso: 8 },
  },
  {
    id: 'radiacion',
    titulo: 'Radiación: ley de Stefan-Boltzmann',
    formula: ['\\dot Q = \\varepsilon\\,\\sigma\\,A\\,(T_1^4 - T_2^4)', '\\sigma = 5{,}67 \\times 10^{-8}\\ \\text{W/(m}^2\\cdot\\text{K}^4)'],
    queDice: 'Todo cuerpo emite radiación electromagnética según su {{pT|temperatura}} absoluta (a temperatura ambiente, infrarroja). No necesita medio material: es como llega la energía del Sol. La potencia neta entre una superficie y su entorno depende de la diferencia de las cuartas potencias de las {{pT|temperaturas}} en kelvin.',
    deDondeViene: 'La ley $T^4$ fue experimental (Stefan) y después deducida de la termodinámica (Boltzmann). La emisividad $\\varepsilon$, entre 0 y 1, dice qué tanto se parece la superficie a un cuerpo negro ideal; el vidrio y las paredes pintadas tienen $\\varepsilon \\approx 0{,}9$.',
    cuandoSirve: 'Siempre está, junto a la convección. Para saltos chicos se puede linealizar, $T_1^4 - T_2^4 \\approx 4T^3\\Delta T$, y queda como un coeficiente $h_{\\text{rad}} = 4\\varepsilon\\sigma T^3 \\approx 4$ W/(m²·K) cerca de 0 °C, que se suma al de convección. Las temperaturas siempre en kelvin.',
    enElParcial: { texto: 'Los coeficientes de película que se usaron al discutir el modelo (8 y 25 W/(m²·K)) incluyen convección y radiación.', paso: 8 },
  },
  {
    id: 'entalpia',
    titulo: 'Entalpía: por qué Q = ΔH a presión constante',
    formula: ['H = U + PV', 'Q_P = \\Delta H'],
    queDice: 'La {{pH|entalpía}} es una función de estado definida como $H = U + PV$. A presión constante, el {{pQ|calor}} intercambiado es exactamente su variación. Por eso los calores latentes y los calores de reacción de las tablas son variaciones de {{pH|entalpía}}: se miden a presión atmosférica.',
    deDondeViene: 'Del primer principio. A presión constante el trabajo de expansión es $W = P\\Delta V$, así que $Q = \\Delta U + P\\Delta V = \\Delta(U + PV) = \\Delta H$. Solo pide presión constante y que no haya otro trabajo que el de expansión.',
    cuandoSirve: 'Para calcular el {{pQ|calor}} de procesos a presión constante por el camino más cómodo: como $H$ es función de estado, $\\Delta H$ depende solo del estado inicial y del final. El {{pQ|calor}} en general **no** es función de estado; lo es acá porque coincide con $\\Delta H$. Si la presión cambiara, ya no se podría elegir el camino.',
    enElParcial: { texto: 'Energía extraída al balde: ΔH = −(501,0 + 83,6) = −584,6 kJ (≈ 140 kcal), calculada en dos etapas cómodas.', paso: 7 },
  },
]

export const PREGUNTAS = [
  {
    pregunta: '¿Qué dice la ley cero y para qué la usaron en el ejercicio?',
    respuesta: 'Que si dos cuerpos están en equilibrio térmico con un tercero, están en equilibrio entre sí: tienen la misma {{pT|temperatura}}. Permitió pasarle a la habitación la {{pT|temperatura}} del balde: si el balde (a 0 °C) está en equilibrio con la habitación, la habitación también está a 0 °C.',
    tema: 'Ley cero',
  },
  {
    pregunta: '¿Cuál es la diferencia entre {{pQ|calor}} y {{pT|temperatura}}?',
    respuesta: 'La {{pT|temperatura}} es una propiedad del estado de un cuerpo (mide la agitación media de sus moléculas). El {{pQ|calor}} es energía en tránsito entre cuerpos, por diferencia de {{pT|temperatura}}: un cuerpo no "tiene" calor, tiene energía interna. Se puede dar {{pQ|calor}} sin cambiar la {{pT|temperatura}} (cambio de fase) y cambiar la {{pT|temperatura}} sin dar {{pQ|calor}} (compresión adiabática).',
    tema: 'Calor y temperatura',
  },
  {
    pregunta: '¿Qué diferencia hay entre {{pc|calor específico}} y capacidad calorífica?',
    respuesta: 'El {{pc|calor específico}} c es propio del material: el {{pQ|calor}} por kilogramo y por grado. La capacidad calorífica C = m·c es del objeto entero: depende de cuánta masa tiene. Un balde grande de agua y un vaso de agua tienen el mismo c, pero el balde tiene mucha más C.',
    tema: 'Calorimetría',
  },
  {
    pregunta: '¿Por qué la {{pT|temperatura}} no cambia durante un cambio de fase?',
    respuesta: 'Porque la energía no va a agitar más las moléculas sino a cambiar la estructura: al fundir, a romper los enlaces de la red del hielo; al solidificar, se libera al formarlos. Mientras coexisten las dos fases a presión fija, la {{pT|temperatura}} queda en la de cambio de fase. Ese {{pQ|calor}} "escondido" es el {{pL|calor latente}}.',
    tema: 'Cambio de fase',
  },
  {
    pregunta: '¿Qué es el punto triple del agua?',
    respuesta: 'El único estado (0,01 °C y 611 Pa) en que sólido, líquido y vapor coexisten en equilibrio. Es donde se juntan las tres líneas del diagrama de fases. Como es un punto fijo y reproducible, se usó para definir la escala Kelvin (273,16 K).',
    tema: 'Diagrama de fases',
  },
  {
    pregunta: '¿Qué es el sobreenfriamiento? ¿Puede pasar en el balde?',
    respuesta: 'Es agua que sigue líquida por debajo de 0 °C porque no hay dónde empezar a formar cristales. Es metaestable, no de equilibrio: una perturbación o un cristal de hielo la congela de golpe. En el balde no puede pasar porque ya hay hielo, que sirve de semilla.',
    tema: 'Diagrama de fases',
  },
  {
    pregunta: '¿Por qué la línea de fusión del agua tiene pendiente negativa?',
    respuesta: 'Porque el hielo es menos denso que el agua líquida (por eso flota). Al aumentar la presión se favorece la fase que ocupa menos volumen, el líquido, así que el hielo funde a una {{pT|temperatura}} algo menor. En casi todas las otras sustancias el sólido es más denso y la pendiente es positiva.',
    tema: 'Diagrama de fases',
  },
  {
    pregunta: '¿Qué dice la ley de Fourier y qué significa el signo menos?',
    respuesta: 'Que el {{pQ|calor}} conducido por unidad de tiempo es proporcional a la {{pk|conductividad}}, al {{pA|área}} y al gradiente de {{pT|temperatura}}: Q̇ = −kA·dT/dx. El signo menos indica que el {{pQ|calor}} va hacia donde la {{pT|temperatura}} baja: de caliente a frío.',
    tema: 'Conducción',
  },
  {
    pregunta: '¿De dónde sale la {{pR|resistencia térmica}} R = e/(kA)?',
    respuesta: 'De integrar Fourier a lo largo del espesor en régimen estacionario. El mismo Q̇ atraviesa todas las secciones, así que Q̇·dx = −kA·dT integrado de 0 a e da Q̇·e = kA·ΔT. Despejando, ΔT = Q̇·e/(kA), y a e/(kA) se le llama {{pR|resistencia térmica}}, por la analogía con Ohm.',
    tema: 'Resistencia térmica',
  },
  {
    pregunta: '¿Cuándo dos capas están en serie y cuándo en paralelo?',
    respuesta: 'En serie si el {{pQ|calor}} tiene que atravesar una y después la otra: pasa el mismo Q̇ y los saltos de {{pT|temperatura}} se suman (aerogel + madera). En paralelo si son caminos distintos entre las mismas dos {{pT|temperaturas}}: tienen el mismo ΔT y los Q̇ se suman (pared opaca y ventana).',
    tema: 'Resistencia térmica',
  },
  {
    pregunta: '¿Por qué la ventana se lleva casi todo el {{pQ|calor}} si es una parte chica de la pared?',
    respuesta: 'Porque está en paralelo con la pared y su {{pR|resistencia}} es 80 veces menor: el vidrio conduce 40 veces más que el aerogel y además es mucho más fino (6 mm contra 9 cm). En paralelo, el {{pQ|calor}} se reparte en proporción inversa a las {{pR|resistencias}}: por la ventana sale el 98,8 %.',
    tema: 'Resistencia térmica',
  },
  {
    pregunta: '¿Qué condición usaron para calcular la {{pT|temperatura}} de las habitaciones vecinas?',
    respuesta: 'Régimen estacionario: la habitación no cambia (ni su {{pT|temperatura}} ni el balde), así que por el primer principio la energía que entra por el ladrillo es igual a la que sale por la pared exterior. Con eso, la vecina tiene que estar más caliente en ΔT = Q̇·R del ladrillo.',
    tema: 'Balance de energía',
  },
  {
    pregunta: '¿Qué es el coeficiente de película y por qué cambia tanto el resultado?',
    respuesta: 'El {{ph|coeficiente h}} resume la transferencia entre una superficie y el aire (convección más radiación): Q̇ = hA·ΔT, es decir una {{pR|resistencia}} 1/(hA) en serie. Junto al vidrio queda una capa de aire casi quieto que aísla mucho más que los 6 mm de vidrio. Al incluirla, la pérdida baja de 5400 W a unos 295 W.',
    tema: 'Convección',
  },
  {
    pregunta: '¿Qué dice la ley de Stefan-Boltzmann?',
    respuesta: 'Que la potencia que irradia una superficie es proporcional a su emisividad, a su {{pA|área}} y a la cuarta potencia de su {{pT|temperatura}} absoluta: Q̇ = εσA·T⁴. El intercambio neto entre dos superficies va con T₁⁴ − T₂⁴, siempre en kelvin. No necesita medio material.',
    tema: 'Radiación',
  },
  {
    pregunta: '¿Por qué Q = ΔH a presión constante? ¿El {{pQ|calor}} es función de estado?',
    respuesta: 'Del primer principio: a presión constante W = P·ΔV, así que Q = ΔU + PΔV = Δ(U + PV) = ΔH. La {{pH|entalpía}} es función de estado; el {{pQ|calor}} en general no (depende del camino). Lo que permite calcular el {{pQ|calor}} del balde por el camino más cómodo es que, a presión constante, coincide con ΔH.',
    tema: 'Entalpía',
  },
  {
    pregunta: '¿Por qué casi toda la energía extraída al balde se va en el cambio de fase?',
    respuesta: 'Porque el {{pL|calor latente}} del agua es muy grande comparado con su calor sensible: congelar 1 kg cuesta 334 kJ, mientras que enfriar 1 kg de hielo 20 grados cuesta 42 kJ. En el balde, 501 kJ de los 584,6 kJ (86 %) son de la solidificación.',
    tema: 'Cambio de fase',
  },
]
