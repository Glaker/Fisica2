import EjercicioLayout from '../parcial2/EjercicioLayout'
import { PaletaContext } from '../Formula'
import OttoEnunciado from './otto/OttoEnunciado'
import OttoVisual from './otto/OttoVisual'
import './otto/Otto.css'
import * as teoria from './otto/teoria/teoriaOtto'
import * as detalle from './otto/detallesOtto'

// Pasos de la resolución (ver formato en StepperResolucion.jsx). Fuente: resolución del grupo (PDF),
// Ejercicio 1. El Visual espera 9 pasos (índices 0 a 8).
const PASOS = [
  // ── 0 ──────────────────────────────────────────────────────────────────────
  {
    titulo: 'Lectura del enunciado: los cuatro estados',
    texto: 'El ciclo Otto ideal tiene cuatro etapas, siempre en este orden: 1→2 compresión adiabática, 2→3 aporte de {{tQ|calor}} a volumen constante, 3→4 expansión adiabática y 4→1 cesión de {{tQ|calor}} a volumen constante.'
      + '\n\n"Parte del punto de menor temperatura y mayor volumen": en el Otto ese punto es el comienzo de la compresión, así que el estado dado (600 K; 1,2 m³; 10 atm) es el **estado 1**.'
      + '\n\n- "Hasta disminuir a la mitad su volumen": $V_2 = V_1/2 = 0{,}6$ m³.'
      + '\n- "Quintuplica su presión inicial": la isocórica 2→3 lleva a $P_3 = 5\\,P_1 = 50$ atm.'
      + '\n- Las isocóricas no cambian el volumen: $V_3 = V_2$ y $V_4 = V_1$.'
      + '\n\nCon la ecuación de estado en el estado 1 sale la cantidad de gas. Conviene guardar el producto $nR$: como el sistema es cerrado, sirve para los cuatro estados.',
    formula: [
      'r = \\frac{V_1}{V_2} = \\frac{1{,}2}{0{,}6} = \\hl{2}',
      '\\eq{gas}{PV = nRT} \\;\\Rightarrow\\; nR = \\frac{P_1 V_1}{T_1}',
      'nR = \\frac{1\\,013\\,250 \\cdot 1{,}2}{600} = \\hl{2026{,}5}\\ \\text{J/K}',
      'n = \\frac{2026{,}5}{8{,}314} = \\hl{243{,}7}\\ \\text{mol}',
    ],
    simbolos: [
      { simbolo: 'r',     significado: '{{tr|Relación de compresión}}: volumen máximo sobre volumen mínimo' },
      { simbolo: 'P_1',   significado: '{{tP|Presión}} del estado 1 = 10 atm = 1 013 250 Pa' },
      { simbolo: 'V_1',   significado: '{{tV|Volumen}} del estado 1 = 1,2 m³' },
      { simbolo: 'T_1',   significado: '{{tT|Temperatura}} del estado 1 = 600 K' },
      { simbolo: 'n',     significado: 'Cantidad de gas [mol], constante en todo el ciclo' },
      { simbolo: 'R',     significado: 'Constante de los gases = 8,314 J/(mol·K)' },
    ],
    origen: 'Por qué el estado 1 es el de menor temperatura: con $PV = nRT$, la temperatura es proporcional al producto $PV$. A lo largo del ciclo, la compresión adiabática calienta el gas, el aporte de {{tQ|calor}} lo calienta más, la expansión lo enfría y la cesión de {{tQ|calor}} lo enfría hasta volver. El mínimo de $T$ queda entre la cesión de {{tQ|calor}} y la compresión: el estado 1, que además está en el volumen máximo.'
      + '\n\nUnidades: en $PV = nRT$ con $R = 8{,}314$ J/(mol·K), la presión va en Pa y el volumen en m³ ($1$ atm $= 101\\,325$ Pa). Así $PV$ queda en joules.'
      + '\n\nLectura alternativa: si "presión inicial" fuera la del comienzo de la etapa ($P_2$), sería $P_3 = 5P_2 = 158{,}7$ atm y $T_3 = 4762$ K. El rendimiento no cambia (paso 8), pero sí la comparación con Carnot.',
    pregunta: {
      pregunta: '¿Cómo saben que el estado dado es el 1 y no otro estado del ciclo?',
      respuesta: 'Por la frase "parte del punto de menor temperatura y mayor volumen". El volumen máximo lo tienen los estados 1 y 4, y de esos dos el más frío es el 1: el 4 todavía no cedió el {{tQ|calor}}. Además el enunciado dice que desde ahí se comprime, y la compresión arranca en 1.',
    },
  },

  // ── 1 ──────────────────────────────────────────────────────────────────────
  {
    titulo: 'Gas monoatómico: $c_V$, $c_P$ y $\\gamma$',
    texto: 'En un gas ideal monoatómico la energía interna es solo la energía cinética de traslación de los átomos. Por equipartición, cada uno de los 3 grados de libertad de traslación aporta $\\frac12 RT$ por mol, y queda $U = \\frac32 nRT$.'
      + '\n\nDe ahí salen los dos calores específicos y su cociente {{tgamma|γ}}, que es el exponente de las adiabáticas.'
      + '\n\nComo $\\gamma > 1$, la adiabática es más empinada que la isoterma: si se comprime sin que el {{tQ|calor}} pueda salir, el gas se calienta y la presión sube más (en el gráfico, 31,75 atm contra 20 atm).',
    formula: [
      { tex: 'U = \\tfrac{3}{2}\\, nRT \\;\\Rightarrow\\; c_V = \\frac{1}{n}\\frac{dU}{dT} = \\tfrac{3}{2}R', detalle: detalle.DETALLE_CV },
      'c_V = \\hl{12{,}47}\\ \\text{J/(mol}\\cdot\\text{K)}',
      { tex: 'c_P - c_V = R \\;\\Rightarrow\\; c_P = \\tfrac{5}{2}R', detalle: detalle.DETALLE_MAYER },
      'c_P = \\hl{20{,}79}\\ \\text{J/(mol}\\cdot\\text{K)}',
      { tex: '\\gamma = \\frac{c_P}{c_V} = \\frac{5/2}{3/2} = \\hl{\\tfrac{5}{3}} \\approx 1{,}667', detalle: detalle.DETALLE_GAMMA },
    ],
    simbolos: [
      { simbolo: 'U',      significado: '{{tU|Energía interna}} del gas [J]' },
      { simbolo: 'c_V',    significado: 'Calor específico molar a volumen constante [J/(mol·K)]' },
      { simbolo: 'c_P',    significado: 'Calor específico molar a presión constante [J/(mol·K)]' },
      { simbolo: '\\gamma', significado: '{{tgamma|Coeficiente adiabático}}: cociente de los calores específicos' },
    ],
    origen: '**Mayer** ($c_P - c_V = R$) no es una ley aparte: se deduce del primer principio. En una isobárica, $Q = n\\,c_P\\,\\Delta T$, $\\Delta U = n\\,c_V\\,\\Delta T$ y $W = P\\,\\Delta V = nR\\,\\Delta T$ (de $PV = nRT$ con $P$ constante). Reemplazando en $\\Delta U = Q - W$: $n c_V \\Delta T = n c_P \\Delta T - nR \\Delta T$, y dividiendo por $n\\Delta T$ queda $c_P = c_V + R$.'
      + '\n\n$c_P > c_V$ porque a presión constante el gas se expande: parte del {{tQ|calor}} se va como {{tW|trabajo}} y hace falta más {{tQ|calor}} para subir la temperatura lo mismo.'
      + '\n\n**$c_V$:** es el {{tQ|calor}} por mol y por kelvin a volumen constante. Ahí $W = 0$ y todo el {{tQ|calor}} va a la {{tU|energía interna}}, así que $c_V = \\frac1n \\frac{dU}{dT}$. Con $U = \\frac32 nRT$ da $\\frac32 R$.',
    pregunta: {
      pregunta: '¿Qué cambiaría si el gas fuera diatómico?',
      respuesta: 'Tendría 5 grados de libertad (3 de traslación y 2 de rotación): $c_V = \\tfrac52 R$, $c_P = \\tfrac72 R$ y $\\gamma = 7/5 = 1{,}4$. Las adiabáticas serían menos empinadas y, con la misma relación de compresión, el {{teta|rendimiento}} del Otto bajaría: $1 - 2^{-0{,}4} \\approx 24$ % en lugar de 37 %.',
    },
  },

  // ── 2 ──────────────────────────────────────────────────────────────────────
  {
    titulo: '1→2: compresión adiabática',
    texto: 'En la compresión no se intercambia {{tQ|calor}} ($Q = 0$): todo el {{tW|trabajo}} que se hace sobre el gas queda como {{tU|energía interna}} y la temperatura sube.'
      + '\n\nEl gas sigue la curva {{eq_adiab|adiabática}}, que no es una ley sino una consecuencia del primer principio (ver "¿De dónde sale?").'
      + '\n\nCon el volumen a la mitad, la temperatura sube a 952,4 K y la presión a 31,75 atm. La presión crece más que el doble porque, además de achicarse el volumen, sube la temperatura.',
    formula: [
      { tex: '\\eq{adiab}{PV^{\\gamma} = \\text{cte}} \\qquad TV^{\\gamma-1} = \\text{cte}', detalle: detalle.DETALLE_ADIABATICA },
      { tex: 'T_2 = T_1\\left(\\frac{V_1}{V_2}\\right)^{\\gamma-1} = 600 \\cdot 2^{2/3} = \\hl{952{,}4}\\ \\text{K}', detalle: detalle.DETALLE_T2 },
      { tex: 'P_2 = P_1\\left(\\frac{V_1}{V_2}\\right)^{\\gamma} = 10 \\cdot 2^{5/3} = \\hl{31{,}75}\\ \\text{atm}', detalle: detalle.DETALLE_P2 },
    ],
    simbolos: [
      { simbolo: '\\gamma - 1', significado: 'Exponente de la temperatura = 2/3' },
      { simbolo: '\\text{cte}', significado: 'Constante: el mismo valor en todos los puntos de la curva' },
      { simbolo: 'V_1/V_2',    significado: '{{tr|Relación de compresión}} r = 2' },
    ],
    origen: '**Deducción de la adiabática.** Con $Q = 0$ el primer principio queda $dU = -\\delta W$. Para un gas ideal $dU = n\\,c_V\\,dT$ y $\\delta W = P\\,dV = \\frac{nRT}{V}\\,dV$:'
      + '\n\n$n\\,c_V\\,dT = -\\frac{nRT}{V}\\,dV \\;\\Rightarrow\\; \\frac{dT}{T} = -\\frac{R}{c_V}\\,\\frac{dV}{V}$'
      + '\n\nPor Mayer, $\\frac{R}{c_V} = \\frac{c_P - c_V}{c_V} = \\gamma - 1$. Integrando entre dos estados: $\\ln\\frac{T_2}{T_1} = -(\\gamma-1)\\ln\\frac{V_2}{V_1}$, o sea $TV^{\\gamma-1} = \\text{cte}$. Reemplazando $T = \\frac{PV}{nR}$ queda $PV^{\\gamma} = \\text{cte}$.'
      + '\n\nVale solo si el proceso es cuasiestático (reversible): en una expansión brusca contra el vacío también es $Q = 0$, pero el gas no sigue esta curva.',
    pregunta: {
      pregunta: '¿Por qué en la compresión sube la temperatura si no se le da {{tQ|calor}} al gas?',
      respuesta: 'Porque se le hace {{tW|trabajo}}. Con {{tQ|Q}} = 0 el primer principio da Δ{{tU|U}} = −{{tW|W}}, y en la compresión {{tW|W}} < 0: el {{tW|trabajo}} entra al gas y queda como {{tU|energía interna}}, que en un gas ideal es temperatura. {{tQ|Calor}} y {{tW|trabajo}} son dos formas de transferir energía; acá solo hay {{tW|trabajo}}.',
    },
  },

  // ── 3 ──────────────────────────────────────────────────────────────────────
  {
    titulo: '2→3: aporte de calor a volumen constante',
    texto: 'El pistón está quieto: en el motor es la combustión, casi instantánea, en el punto muerto superior. Con $V$ constante no hay {{tW|trabajo}}, así que todo el {{tQ|calor}} que entra va a {{tU|energía interna}}: $Q = \\Delta U$.'
      + '\n\nDe la {{eq_gas|ecuación de estado}} con $V$ y $n$ constantes, $P/T$ es constante (Gay-Lussac): la temperatura sube en la misma proporción que la presión, de 31,75 a 50 atm.'
      + '\n\nDa $T_3 = 1500$ K justo, que es $2{,}5\\,T_1$: la lectura $P_3 = 5P_1$ cierra con números exactos.',
    formula: [
      '\\frac{P}{T} = \\frac{nR}{V} = \\text{cte} \\;\\Rightarrow\\; T_3 = T_2\\,\\frac{P_3}{P_2}',
      'T_3 = 952{,}4\\cdot\\frac{50}{31{,}75} = \\hl{1500}\\ \\text{K}',
      'W_{23} = 0 \\;\\Rightarrow\\; Q_{23} = \\Delta U_{23}',
    ],
    simbolos: [
      { simbolo: 'P/T',       significado: 'Cociente que se mantiene constante a volumen constante [atm/K]' },
      { simbolo: 'W_{23}',    significado: '{{tW|Trabajo}} de la etapa 2→3 [J]' },
      { simbolo: 'Q_{23}',    significado: '{{tQ|Calor}} absorbido en la etapa 2→3 [J]' },
    ],
    origen: 'Otra forma de llegar: $T_3 = \\frac{P_3 V_3}{nR} = \\frac{50 \\cdot 101\\,325 \\cdot 0{,}6}{2026{,}5} = 1500$ K. Las dos cuentas usan la misma ecuación de estado.'
      + '\n\nPor qué $W = 0$: el {{tW|trabajo}} es $W = \\int P\\,dV$, y si el volumen no cambia, $dV = 0$ en todo el camino. Puede haber una presión enorme, pero sin desplazamiento no hay {{tW|trabajo}}.',
    pregunta: {
      pregunta: '¿Por qué el {{tQ|calor}} se aporta a volumen constante y no a presión constante?',
      respuesta: 'Es el modelo del motor naftero: la chispa enciende la mezcla y la combustión es tan rápida que el pistón casi no se mueve mientras se libera el {{tQ|calor}}. Si la combustión fuera más lenta, a presión constante, sería el ciclo Diesel.',
    },
  },

  // ── 4 ──────────────────────────────────────────────────────────────────────
  {
    titulo: '3→4: expansión adiabática y cierre del ciclo',
    texto: 'Es la etapa que entrega {{tW|trabajo}} útil (el tiempo de potencia): el gas se expande sin intercambiar {{tQ|calor}}, paga el {{tW|trabajo}} con su {{tU|energía interna}} y se enfría. Vuelve al volumen máximo, $V_4 = V_1 = 1{,}2$ m³, con la misma {{eq_adiab|adiabática}} y la misma relación $r = 2$, ahora al revés.'
      + '\n\n**Verificación del cierre:** la isocórica 4→1 tiene que llevar de vuelta al estado 1. A volumen constante $P/T$ es constante, así que tiene que valer $P_4/T_4 = P_1/T_1$. Da 0,01667 atm/K en los dos: el ciclo cierra.',
    formula: [
      'T_4 = T_3\\left(\\frac{V_3}{V_4}\\right)^{\\gamma-1} = 1500 \\cdot 2^{-2/3} = \\hl{944{,}9}\\ \\text{K}',
      'P_4 = P_3\\left(\\frac{V_3}{V_4}\\right)^{\\gamma} = 50 \\cdot 2^{-5/3} = \\hl{15{,}75}\\ \\text{atm}',
      '\\frac{P_4}{T_4} = \\frac{15{,}75}{944{,}9} = 0{,}01667 = \\frac{10}{600} = \\frac{P_1}{T_1}',
    ],
    simbolos: [
      { simbolo: 'V_3/V_4', significado: 'Inversa de la {{tr|relación de compresión}} = 1/2' },
      { simbolo: 'T_4',     significado: '{{tT|Temperatura}} al final de la expansión [K]' },
      { simbolo: 'P_4',     significado: '{{tP|Presión}} al final de la expansión [atm]' },
    ],
    origen: 'Son las fórmulas del paso 3 con $V_3/V_4 = 1/2$, por eso los exponentes quedan negativos.'
      + '\n\nUn atajo que se usa en el paso 8: las dos adiabáticas tienen la misma relación de volúmenes, así que $T_4/T_3 = T_1/T_2 = 2^{-2/3}$. De ahí $T_4/T_1 = T_3/T_2$, que es lo mismo que verificar el cierre con $P/T$.'
      + '\n\nTabla de estados: 1 (10 atm; 1,2 m³; 600 K), 2 (31,75 atm; 0,6 m³; 952,4 K), 3 (50 atm; 0,6 m³; 1500 K), 4 (15,75 atm; 1,2 m³; 944,9 K). En MPa las presiones son 1,013 / 3,217 / 5,066 / 1,596.',
    pregunta: {
      pregunta: '¿Por qué T₄ es mayor que T₁ si los dos estados tienen el mismo volumen?',
      respuesta: 'Porque el gas recibió {{tQ|calor}} en 2→3 y la expansión no alcanza a gastar toda esa energía: llega a 1,2 m³ todavía caliente (944,9 K) y con más presión. Para volver al estado 1 tiene que ceder {{tQ|calor}} en la isocórica 4→1. Ese {{tQ|calor}} cedido es inevitable: es lo que dice Kelvin-Planck.',
    },
  },

  // ── 5 ──────────────────────────────────────────────────────────────────────
  {
    titulo: '$\\Delta U$, $Q$ y $W$ en cada etapa',
    texto: '**{{tU|Energía interna}}:** la {{eq_du|fórmula de la energía interna}}, $\\Delta U = n\\,c_V\\,\\Delta T$, vale en las cuatro etapas, no solo en las isocóricas (ver "¿De dónde sale?").'
      + '\n\n**{{tW|Trabajo}}:** $W = \\int P\\,dV$. En las isocóricas $dV = 0$, así que $W = 0$ y, por el {{eq_primer|primer principio}}, $Q = \\Delta U$. En las adiabáticas $Q = 0$, así que $W = -\\Delta U$; integrando $PV^\\gamma = \\text{cte}$ se obtiene el mismo valor (control cruzado).'
      + '\n\n**Lectura:** el {{tQ|calor}} entra solo en 2→3 y sale solo en 4→1. El gas recibe {{tW|trabajo}} en la compresión (1→2) y lo entrega en la expansión (3→4), que entrega más.',
    formula: [
      '\\eq{primer}{\\Delta U = Q - W} \\qquad \\eq{du}{\\Delta U = n\\,c_V\\,\\Delta T}',
      'W_{\\text{adiab}} = \\int_{V_i}^{V_f} \\frac{\\text{cte}}{V^{\\gamma}}\\,dV = \\frac{P_f V_f - P_i V_i}{1-\\gamma}',
      '\\begin{array}{c|rrr} \\text{etapa} & \\Delta U\\ [\\text{kJ}] & Q\\ [\\text{kJ}] & W\\ [\\text{kJ}] \\\\ \\hline 1\\to2 & +1071{,}3 & 0 & -1071{,}3 \\\\ 2\\to3 & +1664{,}4 & \\hl{+1664{,}4} & 0 \\\\ 3\\to4 & -1687{,}2 & 0 & +1687{,}2 \\\\ 4\\to1 & -1048{,}5 & \\hl{-1048{,}5} & 0 \\end{array}',
    ],
    simbolos: [
      { simbolo: '\\Delta U', significado: 'Variación de {{tU|energía interna}} del gas [J]' },
      { simbolo: 'Q',         significado: '{{tQ|Calor}}: > 0 si lo absorbe el gas [J]' },
      { simbolo: 'W',         significado: '{{tW|Trabajo}} hecho por el gas: > 0 en la expansión [J]' },
      { simbolo: 'n\\,c_V',   significado: '= 3/2·nR = 3039,8 J/K' },
    ],
    origen: '**Por qué $\\Delta U = n c_V \\Delta T$ sirve siempre:** en un gas ideal $U$ depende solo de $T$ (experiencia de Joule), y $U$ es función de estado, así que $\\Delta U$ no depende del camino. Se puede calcular por un camino imaginario a volumen constante entre las mismas temperaturas: ahí $W = 0$ y $\\Delta U = Q = n c_V \\Delta T$. Como el resultado no depende del camino, vale para cualquier proceso.'
      + '\n\n**{{tW|Trabajo}} adiabático integrando:** con $P = \\text{cte}\\cdot V^{-\\gamma}$, $\\int V^{-\\gamma}\\,dV = \\frac{V^{1-\\gamma}}{1-\\gamma}$, y $\\text{cte}\\cdot V^{1-\\gamma} = PV$. En 1→2, $\\frac{P_2V_2 - P_1V_1}{1-\\gamma}$ da $-1071{,}3$ kJ, igual que $-n\\,c_V\\,(T_2 - T_1)$; en 3→4 los dos caminos dan $+1687{,}2$ kJ.',
    pregunta: {
      pregunta: '¿El {{tQ|calor}} y el {{tW|trabajo}} son funciones de estado?',
      respuesta: 'No: dependen del camino. Por eso en el ciclo completo {{tQ|Q}} y {{tW|W}} no se anulan (dan 615,9 kJ cada uno), mientras que Δ{{tU|U}}, que sí es función de estado, vuelve a cero. Lo que fijan los estados inicial y final es la diferencia {{tQ|Q}} − {{tW|W}} = Δ{{tU|U}}.',
    },
  },

  // ── 6 ──────────────────────────────────────────────────────────────────────
  {
    titulo: 'Ciclo completo: trabajo neto',
    texto: 'Sumando las cuatro etapas, la {{tU|energía interna}} vuelve exactamente a su valor inicial: $\\Delta U_{\\text{ciclo}} = 0$, porque el gas termina en el mismo estado y $U$ es función de estado. Por el {{eq_primer|primer principio}}, entonces, el {{tW|trabajo}} neto es igual al {{tQ|calor}} neto.'
      + '\n\nEn el plano P–V el {{tW|trabajo}} de cada etapa es el área bajo su curva (positiva si $V$ crece, negativa si decrece). Al sumar queda **el área encerrada por el ciclo**. Se recorre en sentido horario, por eso $W_{\\text{neto}} > 0$: es un motor.',
    formula: [
      '\\begin{aligned} \\Delta U_{\\text{ciclo}} &= 1071{,}3 + 1664{,}4 - 1687{,}2 - 1048{,}5 \\\\ &= \\hl{0} \\end{aligned}',
      '\\eq{primer}{\\Delta U = Q - W} = 0 \\;\\Rightarrow\\; W_{\\text{neto}} = Q_{\\text{neto}}',
      '\\begin{aligned} W_{\\text{neto}} &= 1687{,}2 - 1071{,}3 = 1664{,}4 - 1048{,}5 \\\\ &= \\hl{615{,}9}\\ \\text{kJ} \\end{aligned}',
    ],
    simbolos: [
      { simbolo: 'W_{\\text{neto}}', significado: '{{tW|Trabajo}} neto de una vuelta = área encerrada [J]' },
      { simbolo: 'Q_{\\text{neto}}', significado: '{{tQ|Calor}} absorbido menos {{tQ|calor}} cedido [J]' },
    ],
    origen: 'Por qué el área encerrada: $W_{34} = \\int_{V_2}^{V_1} P_{\\text{arriba}}\\,dV$ es el área bajo la curva de arriba, y $W_{12} = \\int_{V_1}^{V_2} P_{\\text{abajo}}\\,dV$ es menos el área bajo la de abajo (se integra hacia volúmenes menores). La suma es el área entre las dos curvas. Las isocóricas no aportan: son verticales.'
      + '\n\nSi el ciclo se recorriera en sentido antihorario, el {{tW|trabajo}} neto sería negativo: habría que entregarle {{tW|trabajo}}, y funcionaría como heladera o bomba de {{tQ|calor}}.',
    pregunta: {
      pregunta: 'Si Δ{{tU|U}} del ciclo es cero, ¿de dónde sale el {{tW|trabajo}} que entrega el motor?',
      respuesta: 'Del {{tQ|calor}}. Δ{{tU|U}} = 0 dice que en una vuelta el gas no gasta su propia energía: todo el {{tW|trabajo}} neto sale del {{tQ|calor}} neto, {{tQ|Q}}abs − |{{tQ|Q}}ced|. El gas es solo el intermediario que transforma parte del {{tQ|calor}} en {{tW|trabajo}}.',
    },
  },

  // ── 7 ──────────────────────────────────────────────────────────────────────
  {
    titulo: 'Rendimiento del ciclo',
    texto: 'El {{teta|rendimiento}} de un motor es la fracción del {{tQ|calor}} absorbido que sale como {{tW|trabajo}} neto. El {{tQ|calor}} cedido no se cuenta como entrada: es lo que se pierde.'
      + '\n\nComo el {{tQ|calor}} se intercambia solo en las isocóricas, $\\eta$ se puede escribir con temperaturas; y como las dos adiabáticas tienen la misma relación $r$, todo termina dependiendo solo de $r$ y $\\gamma$. Da el mismo 37,0 %.'
      + '\n\n**Consecuencia:** el {{teta|rendimiento}} del {{eq_otto|Otto ideal}} no depende de cuánto {{tQ|calor}} se le entregue. Con el control de $P_3$ el ciclo crece pero $\\eta$ no cambia (vale también para la lectura alternativa, $P_3 = 5P_2$). Para mejorarlo hay que subir $r$.',
    formula: [
      '\\eta = \\frac{W_{\\text{neto}}}{Q_{\\text{abs}}} = \\frac{615{,}9}{1664{,}4} = \\hl{0{,}370}',
      '\\eta = 1 - \\frac{|Q_{\\text{ced}}|}{Q_{\\text{abs}}} = 1 - \\frac{T_4 - T_1}{T_3 - T_2}',
      '\\eq{otto}{\\eta = 1 - r^{1-\\gamma}} = 1 - 2^{-2/3} = \\hl{37{,}0\\ \\%}',
    ],
    simbolos: [
      { simbolo: '\\eta',              significado: '{{teta|Rendimiento}} (adimensional, o en %)' },
      { simbolo: 'Q_{\\text{abs}}',    significado: '{{tQ|Calor}} absorbido, en 2→3 = 1664,4 kJ' },
      { simbolo: 'Q_{\\text{ced}}',    significado: '{{tQ|Calor}} cedido, en 4→1 = −1048,5 kJ' },
    ],
    origen: 'Paso a paso: $|Q_{\\text{ced}}| = n c_V (T_4 - T_1)$ y $Q_{\\text{abs}} = n c_V (T_3 - T_2)$, y $n c_V$ se simplifica. De las adiabáticas, $T_1 = T_2\\, r^{1-\\gamma}$ y $T_4 = T_3\\, r^{1-\\gamma}$ con el mismo factor. Entonces $T_4 - T_1 = (T_3 - T_2)\\, r^{1-\\gamma}$ y el cociente es $r^{1-\\gamma}$.'
      + '\n\nNo es una ley: es una fórmula propia del Otto ideal, deducida del primer principio y de las adiabáticas. Para otro ciclo (Diesel, Brayton) la fórmula cambia; la definición $\\eta = W_{\\text{neto}}/Q_{\\text{abs}}$ es la misma para cualquier motor.'
      + '\n\nComo $T_1 = T_2\\,r^{1-\\gamma}$, también se puede escribir $\\eta = 1 - T_1/T_2 = 1 - 600/952{,}4 = 37{,}0$ %.',
    pregunta: {
      pregunta: '¿Por qué en los motores se busca aumentar la {{tr|relación de compresión}}? ¿Tiene límite?',
      respuesta: 'Porque $\\eta = 1 - r^{1-\\gamma}$ crece con {{tr|r}}. El límite práctico es la detonación: si la compresión calienta demasiado la mezcla, se enciende sola antes de la chispa. Por eso los motores nafteros andan en {{tr|r}} ≈ 8 a 12, y los Diesel, que encienden justamente por compresión, usan {{tr|r}} más altos.',
    },
  },

  // ── 8 ──────────────────────────────────────────────────────────────────────
  {
    titulo: 'Carnot y el segundo principio',
    texto: 'Las temperaturas extremas del ciclo son $T_{\\text{máx}} = T_3 = 1500$ K y $T_{\\text{mín}} = T_1 = 600$ K. Una máquina de {{eq_carnot|Carnot}} entre esas dos temperaturas tendría 60 %, y el Otto da 37,0 % < 60 %, como exige el teorema de Carnot (alcanza el 62 % del máximo).'
      + '\n\n**Aclaración:** el Otto no es una máquina de dos focos. El {{tQ|calor}} entra mientras el gas va de 952 a 1500 K y sale mientras va de 945 a 600 K. Por eso el 60 % no es "el mismo ciclo hecho reversible", sino una **cota superior** que ninguna máquina entre esas temperaturas extremas puede superar.'
      + '\n\n- **Kelvin-Planck:** la cesión de 1048,5 kJ en 4→1 es obligatoria para volver al estado 1. Si fuera cero, $\\eta$ sería 100 %.'
      + '\n- **Clausius:** recorrido al revés, el ciclo lleva {{tQ|calor}} de la isocórica fría a la caliente, pero solo si se le entregan 615,9 kJ de {{tW|trabajo}}.'
      + '\n- **{{tS|Entropía}}:** las adiabáticas reversibles no cambian $S$, y $\\Delta S_{23} = -\\Delta S_{41}$: en el ciclo $\\Delta S = 0$. Con focos fijos a 1500 K y 600 K, $\\oint \\delta Q/T_{\\text{foco}} < 0$.',
    formula: [
      '\\eq{carnot}{\\eta_{\\text{Carnot}} = 1 - \\frac{T_{\\text{mín}}}{T_{\\text{máx}}}} = 1 - \\frac{600}{1500} = \\hl{60{,}0\\ \\%}',
      '\\Delta S_{23} = n\\,c_V \\ln\\frac{T_3}{T_2} = \\hl{+1380{,}6}\\ \\text{J/K}',
      '\\Delta S_{41} = n\\,c_V \\ln\\frac{T_1}{T_4} = \\hl{-1380{,}6}\\ \\text{J/K}',
      '\\begin{aligned} \\oint \\frac{\\delta Q}{T_{\\text{foco}}} &= \\frac{1664{,}4}{1500} - \\frac{1048{,}5}{600} \\\\ &= \\hl{-0{,}638}\\ \\text{kJ/K} < 0 \\end{aligned}',
    ],
    simbolos: [
      { simbolo: '\\eta_{\\text{Carnot}}', significado: '{{teta|Rendimiento}} de una máquina reversible entre dos focos' },
      { simbolo: 'T_{\\text{máx}},\\ T_{\\text{mín}}', significado: '{{tT|Temperaturas}} extremas del ciclo [K]' },
      { simbolo: '\\Delta S',              significado: 'Variación de {{tS|entropía}} del gas [J/K]' },
      { simbolo: 'T_{\\text{foco}}',       significado: '{{tT|Temperatura}} del foco con el que se intercambia el {{tQ|calor}} [K]' },
    ],
    origen: '**Teorema de Carnot:** ninguna máquina que opere entre dos temperaturas supera a una reversible entre esas mismas temperaturas, y todas las reversibles tienen $\\eta = 1 - T_f/T_c$. Se demuestra con el segundo principio: si una máquina superara a Carnot, combinándola con un Carnot que funcione al revés se obtendría {{tQ|calor}} convertido íntegramente en {{tW|trabajo}} (viola Kelvin-Planck) o {{tQ|calor}} que pasa solo de frío a caliente (viola Clausius).'
      + '\n\n**{{tS|Entropía}}:** $dS = \\delta Q_{\\text{rev}}/T$. En una isocórica $\\delta Q = n c_V\\,dT$, y al integrar queda $n c_V \\ln(T_f/T_i)$. Como $T_3/T_2 = T_4/T_1$ (paso 5), los dos logaritmos son iguales y opuestos.'
      + '\n\n**Desigualdad de Clausius:** si el {{tQ|calor}} se intercambiara con focos fijos a $T_{\\text{máx}}$ y $T_{\\text{mín}}$, el gas lo absorbería estando más frío que el foco y lo cedería estando más caliente: transferencias con un salto finito de temperatura, que son irreversibles. Por eso la integral da negativa; sería cero solo para un ciclo reversible entre esos focos.',
    pregunta: {
      pregunta: '¿Se puede comparar el Otto con una máquina de Carnot si no trabaja entre dos focos?',
      respuesta: 'Sí, pero solo como cota. El teorema de Carnot dice que ninguna máquina que trabaje entre esas temperaturas extremas puede superar 1 − {{tT|T}}mín/{{tT|T}}máx. El Otto toma y cede {{tQ|calor}} a temperaturas intermedias, así que queda por debajo. No es que "el Otto hecho reversible" daría 60 %: el Otto ideal ya es internamente reversible (etapas cuasiestáticas y sin rozamiento) y da 37 %. Lo que lo deja por debajo es que intercambia calor a temperaturas intermedias, no en las extremas.',
    },
  },
]

// Símbolo → color (ver .mc-t* en otto/Otto.css)
const PALETA = { P: 'tP', V: 'tV', T: 'tT', Q: 'tQ', W: 'tW', U: 'tU', 'η': 'teta', 'γ': 'tgamma', r: 'tr', S: 'tS' }

// Ecuaciones con color propio (el orden define el color). Ver \\eq{...} en las fórmulas.
const ECUACIONES = {
  gas:    { label: 'Ecuación de estado',  tex: 'PV = nRT \\qquad nR = 2026{,}5\\ \\text{J/K}' },
  adiab:  { label: 'Adiabática',          tex: 'PV^{\\gamma} = \\text{cte} \\qquad TV^{\\gamma-1} = \\text{cte}' },
  primer: { label: 'Primer principio',    tex: '\\Delta U = Q - W' },
  du:     { label: 'Energía interna',     tex: '\\Delta U = n\\,c_V\\,\\Delta T' },
  otto:   { label: 'Rendimiento Otto',    tex: '\\eta = 1 - r^{1-\\gamma} = 37{,}0\\ \\%' },
  carnot: { label: 'Carnot (cota)',       tex: '\\eta_{\\text{Carnot}} = 1 - \\frac{T_{\\text{mín}}}{T_{\\text{máx}}} = 60{,}0\\ \\%' },
}

// Parcial 3 · Ejercicio 1: ciclo Otto con gas monoatómico, rendimiento y comparación con Carnot
export default function Otto() {
  return (
    <PaletaContext.Provider value={PALETA}>
      <EjercicioLayout
        enunciado={<OttoEnunciado />}
        pasos={PASOS}
        ecuaciones={ECUACIONES}
        Visual={OttoVisual}
        teoria={{ secciones: teoria.SECCIONES, preguntas: teoria.PREGUNTAS }}
      />
    </PaletaContext.Provider>
  )
}
