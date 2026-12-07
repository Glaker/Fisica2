// Teoría general del Parcial 3 (Termodinámica): lo del temario que no está en las secciones de los
// ejercicios (teoriaOtto.js y teoriaParedes.js). "enElParcial" va sin paso: no pertenece a un ejercicio.
// Formato de cada sección y pregunta: ver TeoriaApunte.jsx (parcial2/teoria).

export const SECCIONES = [
  {
    id: 'temperatura',
    titulo: 'Temperatura y escalas termométricas',
    formula: [
      'T\\,[\\text{K}] = t\\,[\\text{°C}] + 273{,}15',
      't\\,[\\text{°F}] = \\tfrac{9}{5}\\, t\\,[\\text{°C}] + 32',
      'T = 273{,}16\\ \\text{K} \\cdot \\lim_{P_{tp} \\to 0} \\frac{P}{P_{tp}} \\quad (\\text{termómetro de gas a } V \\text{ constante})',
    ],
    queDice: 'La temperatura es la propiedad que comparten dos cuerpos en equilibrio térmico (ley cero). Para medirla se usa una propiedad que cambie con ella: la longitud de una columna de mercurio, la resistencia de un metal, la presión de un gas a volumen constante.'
      + '\n- **Celsius:** 0 °C y 100 °C son la fusión y la ebullición del agua a 1 atm.'
      + '\n- **Kelvin:** la escala absoluta. El cero es el cero absoluto y un salto de 1 K es igual a un salto de 1 °C.'
      + '\n- **Fahrenheit:** el agua funde a 32 °F y hierve a 212 °F. Un salto de 1 °C son 1,8 °F. Celsius y Fahrenheit coinciden en −40.',
    deDondeViene: 'Cada termómetro de líquido define su propia escala, y dos termómetros distintos coinciden en los puntos fijos pero no necesariamente entre ellos. El **termómetro de gas a volumen constante** resuelve el problema: en el límite de gas muy diluido, $P/P_{tp}$ es el mismo para cualquier gas, porque todos se comportan como ideales. Así se define una escala que no depende de la sustancia, con el punto triple del agua como referencia. Extrapolando a $P = 0$ aparece el cero absoluto, −273,15 °C. Desde 2019 el kelvin se define fijando el valor de la constante de Boltzmann.',
    cuandoSirve: 'En todas las fórmulas donde aparece $T$ sola (gas ideal, Carnot, entropía, radiación) va en kelvin. Donde aparece solo una diferencia ($Q = mc\\Delta T$, Fourier) da lo mismo kelvin que Celsius.',
    enElParcial: { texto: 'Ejercicio 1: las temperaturas en K (600 K, 1500 K) porque entran en PV = nRT y en Carnot. Ejercicio 2: alcanza con °C porque solo importan saltos (ΔT = 20 °C = 20 K).' },
  },
  {
    id: 'dilatacion',
    titulo: 'Dilatación térmica',
    formula: [
      '\\Delta L = \\alpha\\, L_0\\, \\Delta T \\qquad \\Delta A = \\beta\\, A_0\\, \\Delta T \\qquad \\Delta V = \\gamma\\, V_0\\, \\Delta T',
      '\\beta \\approx 2\\alpha \\qquad \\gamma \\approx 3\\alpha',
    ],
    queDice: 'Casi todos los materiales se agrandan al calentarse. Para cambios chicos de temperatura, el aumento es proporcional al tamaño inicial y al salto de temperatura: $\\alpha$ es el coeficiente lineal, $\\beta$ el superficial y $\\gamma$ el volumétrico (este $\\gamma$ no tiene nada que ver con el $\\gamma = c_P/c_V$ de los gases).',
    deDondeViene: 'Microscópicamente, la energía potencial entre dos átomos no es simétrica: cuesta más acercarlos que alejarlos. Al vibrar con más energía, la distancia media entre átomos crece.'
      + '\n\n**Por qué $\\beta \\approx 2\\alpha$ y $\\gamma \\approx 3\\alpha$:** un cuadrado de lado $L_0$ pasa a tener lado $L_0(1 + \\alpha\\Delta T)$, y su área es $A_0(1 + \\alpha\\Delta T)^2 = A_0(1 + 2\\alpha\\Delta T + \\alpha^2\\Delta T^2)$. Como $\\alpha \\sim 10^{-5}$ K⁻¹, el término $\\alpha^2\\Delta T^2$ es despreciable y queda $\\Delta A \\approx 2\\alpha A_0\\Delta T$. Con un cubo, $(1 + \\alpha\\Delta T)^3 \\approx 1 + 3\\alpha\\Delta T$. Vale para materiales isótropos (que se dilatan igual en todas direcciones).',
    cuandoSirve: 'Juntas de dilatación en puentes y vías, tapas de frascos que se aflojan con agua caliente, bimetales de los termostatos. En líquidos solo tiene sentido $\\gamma$. Un agujero en una placa se agranda al calentarla, como si fuera del mismo material.'
      + '\n\n**El agua es anómala entre 0 y 4 °C:** al calentarse en ese rango se **contrae**, y tiene su densidad máxima a 4 °C. Por eso un lago se congela desde arriba: el agua a 4 °C, más densa, queda en el fondo, y el hielo (todavía menos denso) flota y aísla al resto. La causa son los puentes de hidrógeno, que en el hielo y en el agua fría arman una estructura abierta.',
    enElParcial: { texto: 'En el balde del ejercicio 2 el hielo flota porque es menos denso que el agua líquida. Tiene la misma causa que la anomalía entre 0 y 4 °C (la estructura abierta de puentes de hidrógeno), y es lo que hace que la línea de fusión del agua tenga pendiente negativa.' },
  },
  {
    id: 'gases-reales',
    titulo: 'Gases reales: ecuación de van der Waals',
    formula: ['\\left(P + a\\,\\frac{n^2}{V^2}\\right)\\left(V - n\\,b\\right) = n\\,R\\,T'],
    queDice: 'Es una corrección de $PV = nRT$ con dos constantes propias de cada gas:'
      + '\n- **$b$ (volumen excluido):** las moléculas ocupan lugar, así que el volumen libre para moverse es $V - nb$, no $V$.'
      + '\n- **$a$ (atracción):** las moléculas se atraen. Una molécula a punto de chocar con la pared es frenada por las de atrás, y la presión medida es menor que la "ideal". El término $a\\,n^2/V^2$ devuelve lo que se pierde; va con $(n/V)^2$ porque depende de cuántas moléculas chocan y de cuántas las frenan.',
    deDondeViene: 'Van der Waals (1873) la propuso con un modelo de esferas duras que se atraen. No es exacta, pero es la ecuación más simple que predice la condensación: por debajo de una temperatura crítica, sus isotermas tienen una zona donde el gas se vuelve líquido. De ella sale el punto crítico: $T_c = \\frac{8a}{27Rb}$.',
    cuandoSirve: 'Cuando el gas está denso: presión alta o temperatura cerca de la de condensación. A presiones bajas $V \\gg nb$ y $a n^2/V^2 \\ll P$, y se recupera el gas ideal.',
    enElParcial: { texto: 'En el ejercicio 1 se usa gas ideal: es un enunciado de gas ideal, y a temperaturas de 600 a 1500 K las correcciones son chicas aun a 50 atm.' },
  },
  {
    id: 'diagramas-fases',
    titulo: 'Diagramas de fases: punto triple y punto crítico',
    formula: ['\\text{agua: } T_{tp} = 0{,}01\\ \\text{°C},\\ P_{tp} = 611\\ \\text{Pa} \\qquad T_c = 374\\ \\text{°C},\\ P_c = 22{,}1\\ \\text{MPa}'],
    queDice: 'En el plano P–T, cada sustancia tiene regiones de sólido, líquido y vapor separadas por tres curvas de coexistencia (fusión, vaporización, sublimación).'
      + '\n- **Punto triple:** el único estado donde coexisten las tres fases. Por debajo de su presión el líquido no existe: el sólido pasa directo a vapor (sublima). El CO₂ tiene el punto triple a 5,1 atm, por eso el hielo seco sublima a presión atmosférica.'
      + '\n- **Punto crítico:** donde termina la curva de vaporización. Por encima de la temperatura crítica no se puede licuar un gas solo comprimiéndolo: hay un único **fluido supercrítico**, sin diferencia entre líquido y gas.',
    deDondeViene: 'Es experimental. En el plano P–V se ve el porqué: las isotermas por debajo de $T_c$ tienen un tramo horizontal (líquido y vapor coexisten a presión constante mientras cambia la proporción). Ese tramo se achica al subir la temperatura y desaparece en el punto crítico, donde la isoterma tiene un punto de inflexión horizontal. Por encima de $T_c$ las isotermas se parecen cada vez más a las del gas ideal.',
    cuandoSirve: 'Para saber en qué fase está una sustancia y qué pasa al calentarla o comprimirla. Las curvas de coexistencia explican por qué el agua hierve a menos de 100 °C en la montaña (menos presión) y más en una olla a presión.',
    enElParcial: { texto: 'El diagrama de fases del agua, con la línea de fusión de pendiente negativa y el sobreenfriamiento, está en la teoría del ejercicio 2.' },
  },
  {
    id: 'reversibles',
    titulo: 'Procesos reversibles, irreversibles y cuasiestáticos',
    queDice: '- **Cuasiestático:** tan lento que el sistema pasa por una sucesión de estados de equilibrio. Sus variables ($P$, $V$, $T$) están definidas en todo momento y el proceso se puede dibujar como una curva.'
      + '\n- **Reversible:** cuasiestático y sin disipación. Se puede invertir y dejar al sistema **y al entorno** exactamente como estaban.'
      + '\n- **Internamente reversible:** el sistema pasa por estados de equilibrio y sin rozamiento, pero el intercambio de calor con el entorno puede ser irreversible (salto finito de temperatura). Es el caso de los ciclos ideales como el Otto.'
      + '\n- **Irreversible:** todos los procesos reales. Fuentes típicas: rozamiento, calor que pasa con una diferencia finita de temperatura, expansión libre, mezcla de sustancias, combustión.',
    deDondeViene: 'El reversible es una idealización, un límite al que los procesos reales se acercan. Lo que lo caracteriza es la entropía: en un proceso reversible la entropía del universo no cambia; en uno irreversible aumenta.',
    cuandoSirve: 'Cuasiestático no alcanza para ser reversible. La conducción a través de una pared puede ser lentísima y estacionaria, pero es irreversible: el calor baja de temperatura. Por eso, para calcular $\\Delta S$ de un proceso irreversible, se busca un camino reversible imaginario entre los mismos estados.',
    enElParcial: { texto: 'Ejercicio 1: el Otto ideal es internamente reversible. Para ser totalmente reversible, el calor tendría que intercambiarse con infinitos focos, cada uno a la temperatura del gas en ese instante; con dos focos fijos a 1500 K y 600 K no lo es (desigualdad de Clausius: −0,638 kJ/K < 0). Ejercicio 2: la pérdida por la pared es irreversible; los 5400 W que pasan de 0 °C a −20 °C generan unos 1,56 W/K de entropía.' },
  },
  {
    id: 'procesos-gas-ideal',
    titulo: 'Los cuatro procesos del gas ideal',
    formula: [
      '\\begin{array}{l|cccc} & Q & W & \\Delta U & \\Delta S \\\\ \\hline'
        + ' \\text{Isotérmico} & nRT\\ln(V_2/V_1) & nRT\\ln(V_2/V_1) & 0 & nR\\ln(V_2/V_1) \\\\[6pt]'
        + ' \\text{Isocórico} & n\\,c_V\\,\\Delta T & 0 & n\\,c_V\\,\\Delta T & n\\,c_V\\ln(T_2/T_1) \\\\[6pt]'
        + ' \\text{Isobárico} & n\\,c_P\\,\\Delta T & P\\,\\Delta V & n\\,c_V\\,\\Delta T & n\\,c_P\\ln(T_2/T_1) \\\\[6pt]'
        + ' \\text{Adiabático} & 0 & -n\\,c_V\\,\\Delta T & n\\,c_V\\,\\Delta T & 0'
        + ' \\end{array}',
      'W_{\\text{isot}} = \\int_{V_1}^{V_2} P\\,dV = \\int_{V_1}^{V_2} \\frac{nRT}{V}\\,dV = nRT \\ln\\frac{V_2}{V_1}',
    ],
    queDice: 'Con el primer principio ($\\Delta U = Q - W$), $\\Delta U = n c_V \\Delta T$ para cualquier proceso y $W = \\int P\\,dV$, cada proceso se resuelve con una condición:'
      + '\n- **Isotérmico** ($T$ constante): $\\Delta U = 0$, así que todo el calor que entra sale como trabajo ($Q = W$).'
      + '\n- **Isocórico** ($V$ constante): $W = 0$, todo el calor queda como energía interna.'
      + '\n- **Isobárico** ($P$ constante): $W = P\\Delta V = nR\\Delta T$; el calor se reparte entre energía interna y trabajo.'
      + '\n- **Adiabático** ($Q = 0$): el trabajo sale de la energía interna; reversible, es isentrópico.',
    deDondeViene: '**Trabajo isotérmico:** con $T$ fija, $P = nRT/V$; como $nRT$ es constante sale de la integral, y $\\int dV/V = \\ln(V_2/V_1)$. Si el gas se expande ($V_2 > V_1$), $W > 0$.'
      + '\n\n**Entropía:** $dS = \\delta Q_{\\text{rev}}/T$. En la isoterma $T$ es constante y $\\Delta S = Q/T = nR\\ln(V_2/V_1)$. En la isocórica $\\delta Q = n c_V\\,dT$ y se integra $dT/T$; en la isobárica igual con $c_P$. En la adiabática reversible $\\delta Q = 0$.',
    cuandoSirve: 'Son los bloques con los que se arma cualquier ciclo ideal: Carnot (dos isotermas y dos adiabáticas), Otto (dos isocóricas y dos adiabáticas), Diesel (una isobárica, una isocórica y dos adiabáticas). Las fórmulas de $\\Delta U$ y $\\Delta S$ valen entre los mismos estados aunque el proceso real sea otro, porque son funciones de estado; las de $Q$ y $W$, solo para ese proceso.',
    enElParcial: { texto: 'El ejercicio 1 usa las filas isocórica y adiabática: $\\Delta S_{23} = n\\,c_V\\ln(T_3/T_2) = +1380{,}6$ J/K y ΔS = 0 en las adiabáticas.' },
  },
  {
    id: 'frigorificas',
    titulo: 'Máquinas frigoríficas y bombas de calor',
    formula: [
      '\\text{COP}_{\\text{frig}} = \\frac{|Q_f|}{W} \\qquad \\text{COP}_{\\text{bomba}} = \\frac{|Q_c|}{W} = \\text{COP}_{\\text{frig}} + 1',
      '\\text{COP}_{\\text{frig}} \\le \\frac{T_f}{T_c - T_f} \\qquad \\text{COP}_{\\text{bomba}} \\le \\frac{T_c}{T_c - T_f}',
    ],
    queDice: 'Son motores térmicos funcionando al revés: reciben trabajo $W$ y con él sacan calor $Q_f$ de un foco frío y entregan $|Q_c| = |Q_f| + W$ a uno caliente. Una **heladera** o un aire acondicionado aprovechan el calor que sacan; una **bomba de calor** (un split en modo calefacción) aprovecha el que entrega. El rendimiento se mide con el **COP** (coeficiente de operación): lo que se aprovecha sobre el trabajo que se paga. Puede ser mayor que 1, y normalmente lo es.',
    deDondeViene: 'La definición es como la del rendimiento. Que se necesite trabajo es el enunciado de Clausius (ver la teoría del ejercicio 1). Los límites salen de un Carnot invertido, donde $|Q_c|/|Q_f| = T_c/T_f$: ninguna máquina entre esos focos puede tener un COP mayor.',
    cuandoSirve: 'Cuanto más chica la diferencia de temperaturas, mayor el COP máximo: por eso un split calefacciona peor cuando afuera hace mucho frío. Ejemplo: entre −20 °C afuera y 20 °C adentro, el COP de una bomba de Carnot es 293,15/40 ≈ 7,3. Aun así, el COP no puede ser infinito: siempre hace falta trabajo.',
    enElParcial: { texto: 'Para reponer los 5400 W que pierde la habitación del ejercicio 2, una bomba de calor ideal entre −20 °C y 20 °C necesitaría como mínimo unos 740 W de trabajo; una estufa eléctrica, los 5400 W completos.' },
  },
  {
    id: 'entropia-universo',
    titulo: 'Entropía: procesos, universo e interpretación estadística',
    formula: [
      '\\Delta S_{\\text{universo}} = \\Delta S_{\\text{sistema}} + \\Delta S_{\\text{entorno}} \\ge 0',
      '\\Delta S_{\\text{fase}} = \\frac{m\\,L}{T} \\qquad \\Delta S_{\\text{contacto}} = Q\\left(\\frac{1}{T_f} - \\frac{1}{T_c}\\right) > 0',
      'S = k_B \\ln \\Omega',
    ],
    queDice: 'La definición ($dS = \\delta Q_{\\text{rev}}/T$) y la desigualdad de Clausius están en la teoría del ejercicio 1. Acá, cómo se calcula en otros procesos y qué significa:'
      + '\n- **Cambio de fase:** ocurre a $T$ constante, así que $\\Delta S = mL/T$ (positivo al fundir o evaporar, negativo al solidificar).'
      + '\n- **Calor entre dos cuerpos a distinta temperatura:** el caliente pierde $Q/T_c$ y el frío gana $Q/T_f$, que es más. El total siempre aumenta.'
      + '\n- **Expansión libre:** no hay calor ni trabajo, pero $\\Delta S = nR\\ln(V_2/V_1) > 0$. Se calcula con una isoterma reversible imaginaria entre los mismos estados.'
      + '\n\n**Segundo principio en forma de entropía:** la entropía del universo nunca disminuye. No cambia en los procesos reversibles y aumenta en los irreversibles. La de un sistema sí puede bajar, si la del entorno sube por lo menos lo mismo.',
    deDondeViene: '**Interpretación estadística (Boltzmann):** un mismo estado macroscópico ($P$, $V$, $T$) se puede lograr con muchísimas configuraciones de las moléculas (microestados); $\\Omega$ es cuántas. $S = k_B\\ln\\Omega$ mide entonces cuántas formas microscópicas tiene el sistema de estar como está: lo que se suele llamar "desorden". Si un gas pasa a ocupar el doble de volumen, cada molécula tiene el doble de lugares posibles, $\\Omega$ se multiplica por $2^N$ y $\\Delta S = Nk_B\\ln 2 = nR\\ln 2$: lo mismo que da la termodinámica.',
    cuandoSirve: 'Explica por qué los procesos tienen una dirección: el sistema evoluciona hacia los macroestados con más microestados, porque son abrumadoramente más probables. No es imposible que todo el aire de una habitación se junte en un rincón, pero con $10^{27}$ moléculas la probabilidad es tan chica que nunca se observa.',
    enElParcial: { texto: 'Al solidificarse el agua del balde, su entropía baja 501 000/273,15 ≈ 1834 J/K. No viola nada: si ese calor va a un ambiente a −20 °C, el ambiente gana 501 000/253,15 ≈ 1979 J/K, y el universo aumenta unos 145 J/K.' },
  },
]

export const PREGUNTAS = [
  {
    pregunta: '¿Por qué en algunas fórmulas la temperatura tiene que ir en kelvin y en otras da lo mismo?',
    respuesta: 'Las escalas Kelvin y Celsius solo están corridas 273,15, así que las diferencias de temperatura valen lo mismo en las dos. Donde aparece solo un ΔT (calor sensible, Fourier) da igual. Donde aparece T sola, o un cociente de temperaturas (PV = nRT, Carnot, entropía, radiación), hace falta la escala absoluta, que empieza en el cero absoluto.',
    tema: 'Temperatura',
  },
  {
    pregunta: '¿Por qué el termómetro de gas sirve para definir una escala de temperatura?',
    respuesta: 'Porque cuando el gas está muy diluido todos los gases se comportan como ideales, y el cociente $P/P_{tp}$ a volumen constante da lo mismo sea cual sea el gas. La escala no depende de la sustancia del termómetro, a diferencia de los de mercurio o alcohol.',
    tema: 'Temperatura',
  },
  {
    pregunta: '¿Por qué el coeficiente de dilatación superficial es aproximadamente el doble del lineal?',
    respuesta: 'Porque el área es un largo por un ancho y los dos se dilatan: A = A₀(1 + αΔT)² = A₀(1 + 2αΔT + α²ΔT²). Como α es del orden de 10⁻⁵ por grado, el término con α² es despreciable y queda β ≈ 2α. Con el volumen, tres dimensiones, γ ≈ 3α.',
    tema: 'Dilatación',
  },
  {
    pregunta: '¿Qué tiene de raro la dilatación del agua y qué consecuencia tiene?',
    respuesta: 'Entre 0 y 4 °C el agua se contrae al calentarse: tiene su densidad máxima a 4 °C, y el hielo es todavía menos denso. Por eso los lagos se congelan desde arriba: el agua a 4 °C queda en el fondo y la capa de hielo flota y aísla al resto, lo que permite la vida debajo.',
    tema: 'Dilatación',
  },
  {
    pregunta: '¿Qué corrigen las constantes a y b de la ecuación de van der Waals?',
    respuesta: 'b corrige el volumen que ocupan las propias moléculas: el volumen libre es V − nb. a corrige las atracciones entre moléculas: frenan a las que van a chocar con la pared, y la presión medida es menor que la ideal; por eso se suma a·n²/V² a la presión. A bajas densidades las dos correcciones se vuelven despreciables.',
    tema: 'Gases reales',
  },
  {
    pregunta: '¿Qué es el punto crítico?',
    respuesta: 'El estado donde termina la curva de vaporización. Por encima de la temperatura crítica no hay diferencia entre líquido y gas: no se puede licuar el gas solo comprimiéndolo, y la sustancia es un fluido supercrítico. En el diagrama P–V, la isoterma crítica tiene un punto de inflexión horizontal.',
    tema: 'Diagramas de fases',
  },
  {
    pregunta: '¿Por qué el hielo seco no se derrite sino que sublima?',
    respuesta: 'Porque el punto triple del CO₂ está a 5,1 atm. A presión atmosférica, que es menor, el CO₂ líquido no puede existir: al calentarlo, el sólido pasa directo a vapor.',
    tema: 'Diagramas de fases',
  },
  {
    pregunta: '¿Qué diferencia hay entre un proceso cuasiestático y uno reversible?',
    respuesta: 'Cuasiestático es que pasa por estados de equilibrio, tan lento que las variables están definidas siempre. Reversible es, además, que no hay disipación: se puede invertir y dejar sistema y entorno como estaban. Todo reversible es cuasiestático, pero no al revés: la conducción lenta a través de una pared es cuasiestática y es irreversible.',
    tema: 'Procesos',
  },
  {
    pregunta: '¿Por qué los procesos reales son irreversibles?',
    respuesta: 'Porque siempre hay algo que disipa: rozamiento, calor que pasa con una diferencia finita de temperatura, expansiones contra una presión distinta, mezclas. Todos aumentan la entropía del universo. El proceso reversible es un límite ideal, útil para calcular y para acotar lo que se puede lograr.',
    tema: 'Procesos',
  },
  {
    pregunta: '¿De dónde sale el trabajo de una expansión isotérmica de un gas ideal?',
    respuesta: 'De W = ∫P dV con P = nRT/V. Como T es constante, nRT sale de la integral y queda nRT·∫dV/V = nRT·ln(V₂/V₁). Como ΔU = 0 en la isoterma, el gas absorbe exactamente ese mismo calor.',
    tema: 'Procesos del gas ideal',
  },
  {
    pregunta: 'En una expansión isotérmica, ¿de dónde sale la energía para hacer trabajo si la energía interna no cambia?',
    respuesta: 'Del calor que entra desde el foco: Q = W. La energía interna de un gas ideal depende solo de T, así que a temperatura constante no cambia, y toda la energía que el gas entrega como trabajo la recibe como calor.',
    tema: 'Procesos del gas ideal',
  },
  {
    pregunta: '¿Por qué el COP de una bomba de calor puede ser mayor que 1? ¿No viola la conservación de la energía?',
    respuesta: 'No. El trabajo no se convierte en calor: se usa para mover calor que ya existía, sacándolo del exterior frío. Al interior llega ese calor más el trabajo, $|Q_c| = |Q_f| + W$, así que lo entregado supera a lo pagado. La energía se conserva; lo que el segundo principio impide es hacerlo sin trabajo.',
    tema: 'Máquinas frigoríficas',
  },
  {
    pregunta: '¿Por qué una bomba de calor rinde menos cuando afuera hace más frío?',
    respuesta: 'Porque su COP máximo es $T_c/(T_c - T_f)$: cuanto mayor la diferencia entre adentro y afuera, menor el COP. Hay que "subir" el calor un escalón de temperatura más grande, y eso cuesta más trabajo por cada joule entregado.',
    tema: 'Máquinas frigoríficas',
  },
  {
    pregunta: 'Si la entropía del universo siempre aumenta, ¿cómo puede disminuir la entropía del agua cuando se congela?',
    respuesta: 'Porque el segundo principio habla del universo, no de un sistema solo. El agua al congelarse cede calor y su entropía baja, pero ese calor lo recibe un entorno más frío, que gana más entropía de la que perdió el agua (Q/T es mayor si T es menor). El total aumenta.',
    tema: 'Entropía',
  },
  {
    pregunta: '¿Qué significa S = k·ln Ω?',
    respuesta: 'Que la entropía mide cuántos microestados (configuraciones de las moléculas) corresponden a un mismo estado macroscópico. Los procesos espontáneos van hacia macroestados con más microestados porque son muchísimo más probables. Por eso la entropía se asocia al "desorden" y explica la dirección de los procesos.',
    tema: 'Entropía',
  },
  {
    pregunta: 'En una expansión libre no hay calor, ¿por qué aumenta la entropía?',
    respuesta: 'Porque dS = δQ/T vale solo por caminos reversibles, y la expansión libre es irreversible. Como S es función de estado, se calcula por un camino reversible entre los mismos estados (una isoterma): ΔS = nR·ln(V₂/V₁) > 0. Estadísticamente: con más volumen, cada molécula tiene más lugares posibles.',
    tema: 'Entropía',
  },
]
