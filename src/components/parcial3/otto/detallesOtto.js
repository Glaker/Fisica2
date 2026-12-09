// Cuadros de detalle de las fórmulas del Ejercicio 1 (pasos 2 y 3): el desarrollo que lleva a cada
// fórmula, para la defensa oral. Formato en DetalleFormula.jsx; se usan en Otto.jsx.

const J_MOL_K = '\\text{J/(mol}\\cdot\\text{K)}'

// ── Paso 2: gas monoatómico ───────────────────────────────────────────────────
export const DETALLE_CV = {
  titulo: 'De dónde sale $c_V = \\tfrac32 R$',
  renglones: [
    {
      texto: 'Gas monoatómico: solo traslación, 3 grados de libertad. Por equipartición cada uno aporta $\\tfrac12 RT$ por mol.',
      tex: 'U = \\tfrac32\\,nRT',
    },
    {
      texto: '$c_V$ es el {{tQ|calor}} para subirle 1 K a un mol, a volumen constante. Ahí $W = 0$, entonces $Q = \\Delta U$, y por definición $Q = n\\,c_V\\,\\Delta T$. Entonces',
      tex: '\\Delta U = n\\,c_V\\,\\Delta T',
    },
    {
      texto: 'Despejo $c_V$. Se divide por $n$ porque es por mol:',
      tex: 'c_V = \\dfrac{1}{n}\\dfrac{dU}{dT}',
    },
    {
      texto: 'Derivo $U$ respecto de $T$ ($n$ y $R$ son constantes, la $T$ desaparece al derivar):',
      tex: '\\dfrac{dU}{dT} = \\tfrac32\\,nR',
    },
    {
      texto: 'Reemplazo y se cancela la $n$:',
      tex: `c_V = \\dfrac1n\\cdot\\tfrac32\\,nR = \\tfrac32R = 12{,}47\\ ${J_MOL_K}`,
    },
  ],
}

export const DETALLE_MAYER = {
  titulo: 'De dónde sale $c_P = c_V + R$ (Mayer)',
  intro: 'Se plantea una isobárica (presión constante) y se escriben tres cosas:',
  renglones: [
    { tex: 'Q = n\\,c_P\\,\\Delta T', cierre: '(es la definición de $c_P$)' },
    { tex: '\\Delta U = n\\,c_V\\,\\Delta T', cierre: '(vale siempre, porque $U$ depende solo de $T$)' },
    { tex: 'W = P\\,\\Delta V = nR\\,\\Delta T', cierre: '(de $PV = nRT$ con $P$ constante)' },
    { texto: 'Primer principio:', tex: '\\Delta U = Q - W' },
    { texto: 'Reemplazo:', tex: 'n\\,c_V\\,\\Delta T = n\\,c_P\\,\\Delta T - nR\\,\\Delta T' },
    { texto: 'Divido por $n\\,\\Delta T$:', tex: 'c_V = c_P - R \\;\\Rightarrow\\; c_P = c_V + R' },
    { texto: 'Resultado:', tex: `c_P = \\tfrac52R = 20{,}79\\ ${J_MOL_K}` },
  ],
  nota: '$c_P$ es mayor que $c_V$ porque a presión constante parte del {{tQ|calor}} se va como {{tW|trabajo}} de expansión.',
}

export const DETALLE_GAMMA = {
  titulo: 'Qué es $\\gamma$',
  renglones: [
    {
      tex: '\\gamma = \\dfrac{c_P}{c_V} = \\dfrac{\\tfrac52R}{\\tfrac32R} = \\dfrac53 \\approx 1{,}667',
      cierre: '(la $R$ se cancela)',
    },
  ],
  nota: 'Es el exponente de las adiabáticas ($PV^\\gamma = \\text{cte}$). Cuanto mayor es $\\gamma$, más empinada es la curva.',
}

// ── Paso 3: 1→2, compresión adiabática ────────────────────────────────────────
export const DETALLE_ADIABATICA = {
  titulo: 'De dónde sale $PV^\\gamma = \\text{cte}$',
  renglones: [
    {
      texto: 'Adiabática: $Q = 0$, entonces el primer principio queda',
      tex: 'dU = -\\delta W',
    },
    {
      texto: 'Reemplazo cada lado: $dU = n\\,c_V\\,dT$ ($U$ depende solo de $T$) y $\\delta W = P\\,dV$ con $P = \\dfrac{nRT}{V}$ (la $P$ no es constante). Queda',
      tex: 'n\\,c_V\\,dT = -\\dfrac{nRT}{V}\\,dV',
    },
    {
      texto: 'Separo variables: divido por $n\\,c_V\\,T$ y se cancelan $n$ y $T$.',
      tex: '\\dfrac{dT}{T} = -\\dfrac{R}{c_V}\\,\\dfrac{dV}{V}',
    },
    {
      texto: 'Por Mayer, $\\dfrac{R}{c_V} = \\dfrac{c_P - c_V}{c_V} = \\gamma - 1$. Queda',
      tex: '\\dfrac{dT}{T} = -(\\gamma-1)\\,\\dfrac{dV}{V}',
    },
    {
      texto: 'Integro entre el estado 1 y el 2:',
      tex: '\\ln\\dfrac{T_2}{T_1} = (\\gamma-1)\\ln\\dfrac{V_1}{V_2} \\;\\Rightarrow\\; T\\,V^{\\gamma-1} = \\text{cte}',
    },
    {
      texto: 'Con $T = \\dfrac{PV}{nR}$ ($nR$ es constante):',
      tex: 'P\\,V\\cdot V^{\\gamma-1} = P\\,V^{\\gamma} = \\text{cte}',
    },
  ],
  nota: 'Vale solo si el proceso es cuasiestático.',
}

export const DETALLE_T2 = {
  titulo: 'Cómo se calcula $T_2$',
  renglones: [
    {
      texto: '$T\\,V^{\\gamma-1}$ vale lo mismo en el estado 1 y en el 2:',
      tex: 'T_1V_1^{\\gamma-1} = T_2V_2^{\\gamma-1}',
    },
    {
      texto: 'Despejo $T_2$:',
      tex: 'T_2 = T_1\\left(\\dfrac{V_1}{V_2}\\right)^{\\gamma-1}',
    },
    {
      texto: 'Con $\\gamma - 1 = 2/3$ y $V_1/V_2 = 2$:',
      tex: 'T_2 = 600\\cdot2^{2/3} = 600\\cdot1{,}587 = 952{,}4\\ \\text{K}',
    },
  ],
}

export const DETALLE_P2 = {
  titulo: 'Cómo se calcula $P_2$',
  renglones: [
    {
      texto: '$P\\,V^{\\gamma}$ vale lo mismo en el estado 1 y en el 2:',
      tex: 'P_1V_1^{\\gamma} = P_2V_2^{\\gamma}',
    },
    {
      texto: 'Despejo $P_2$:',
      tex: 'P_2 = P_1\\left(\\dfrac{V_1}{V_2}\\right)^{\\gamma}',
    },
    {
      texto: 'Con $\\gamma = 5/3$:',
      tex: 'P_2 = 10\\cdot2^{5/3} = 31{,}75\\ \\text{atm}',
    },
    {
      texto: '**Por qué sube más del doble.** Como $\\gamma = 1 + \\tfrac23$:',
      tex: '\\dfrac{P_2}{P_1} = 2^{1}\\cdot2^{2/3} = 2\\times1{,}587 = 3{,}175',
      cierre: 'El 2 es porque el volumen se achicó a la mitad, y el 1,587 porque además el gas se calentó.',
    },
  ],
}
