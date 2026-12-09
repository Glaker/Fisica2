import { useState, useRef, useLayoutEffect, useEffect, useId } from 'react'
import { createPortal } from 'react-dom'
import Formula, { MathText } from './Formula'
import './DetalleFormula.css'

/*
 * Fórmula en bloque con un cuadro de detalle (el desarrollo que lleva a ella), para la defensa oral.
 *
 *   detalle = {
 *     titulo:    'De dónde sale $c_V$',          // obligatorio; admite $...$
 *     intro:     'Texto antes de los renglones',  // opcional
 *     renglones: [                                // uno por cuenta; se numeran (si hay más de uno)
 *       { texto: 'Explicación con $x$', tex: 'fórmula en bloque', cierre: 'texto después' },
 *     ],                                          // los tres campos son opcionales
 *     nota:      'Nota al pie',                   // opcional
 *   }
 *
 * Se abre al pasar el mouse o al darle foco; click (o tap, o Enter) lo deja fijo hasta otro click,
 * un click afuera o Escape. Se dibuja en un portal con posición fija, así no lo recorta el overflow
 * de los contenedores, y se ubica donde entre completo sin tapar la fórmula: abajo, arriba o al costado.
 * Si es más alto que la ventana, achica la letra lo justo para que entre (hasta ESCALA_MIN).
 */
const MARGEN = 8                 // distancia mínima al borde de la ventana [px]
const SEP = 10                   // separación entre la fórmula y el cuadro [px]
const EVENTO = 'detalle-formula-abierto'   // al abrir uno se cierran los demás
const ESCALA_MIN = 0.8           // letra mínima, relativa a la del CSS

// Alto del cuadro con todo su contenido (scrollHeight no cuenta el borde)
const altoTotal = c => c.scrollHeight + c.offsetHeight - c.clientHeight

export default function FormulaConDetalle({ tex, detalle }) {
  const [modo, setModo] = useState(null)   // null | 'hover' | 'fijo'
  const [pos, setPos] = useState(null)
  const id = useId()
  const anclaRef = useRef(null)
  const cuadroRef = useRef(null)
  const timer = useRef()
  const letra = useRef()   // tamaño de letra ajustado (undefined = el del CSS)

  const abrir = () => { clearTimeout(timer.current); setModo(m => m ?? 'hover') }
  const soltar = () => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setModo(m => (m === 'hover' ? null : m)), 150)
  }
  const alternar = () => { clearTimeout(timer.current); setModo(m => (m === 'fijo' ? null : 'fijo')) }
  const cerrar = () => { clearTimeout(timer.current); setModo(null) }

  useEffect(() => () => clearTimeout(timer.current), [])

  // Si el cuadro no entra en el alto de la ventana, se achica la letra (se mide antes de pintar)
  const ajustarLetra = () => {
    const cuadro = cuadroRef.current
    if (!cuadro) return
    cuadro.style.fontSize = ''
    letra.current = undefined
    const disponible = document.documentElement.clientHeight - 2 * MARGEN
    let h = altoTotal(cuadro)
    if (h <= disponible) return
    const base = parseFloat(getComputedStyle(cuadro).fontSize)
    let escala = 1
    for (let k = 0; k < 6 && h > disponible && escala > ESCALA_MIN; k++) {
      escala = Math.max(ESCALA_MIN, escala * (disponible / h) * 0.99)
      cuadro.style.fontSize = `${(base * escala).toFixed(2)}px`
      h = altoTotal(cuadro)
    }
    letra.current = cuadro.style.fontSize
  }

  // Ubicación: abajo, arriba, a la izquierda o a la derecha, lo primero donde entre completo.
  // Si no entra en ningún lado, del lado con más lugar (arriba o abajo) y con barra de desplazamiento.
  const ubicar = () => {
    const ancla = anclaRef.current, cuadro = cuadroRef.current
    if (!ancla || !cuadro) return
    const a = ancla.getBoundingClientRect()
    const vw = document.documentElement.clientWidth
    const vh = document.documentElement.clientHeight
    const w = cuadro.offsetWidth
    const h = Math.min(altoTotal(cuadro), vh - 2 * MARGEN)
    const clamp = (x, min, max) => Math.max(min, Math.min(x, max))
    const izqCentrado = clamp(a.left + a.width / 2 - w / 2, MARGEN, vw - MARGEN - w)
    const arribaCentrado = clamp(a.top + a.height / 2 - h / 2, MARGEN, vh - MARGEN - h)

    const abajo = vh - MARGEN - (a.bottom + SEP)
    const arriba = a.top - SEP - MARGEN
    let p
    if (h <= abajo) p = { top: a.bottom + SEP, left: izqCentrado }
    else if (h <= arriba) p = { top: a.top - SEP - h, left: izqCentrado }
    else if (w <= a.left - SEP - MARGEN) p = { top: arribaCentrado, left: a.left - SEP - w }
    else if (w <= vw - MARGEN - a.right - SEP) p = { top: arribaCentrado, left: a.right + SEP }
    else if (abajo >= arriba) p = { top: a.bottom + SEP, left: izqCentrado, maxHeight: Math.max(abajo, 120) }
    else { const mh = Math.max(arriba, 120); p = { top: a.top - SEP - mh, left: izqCentrado, maxHeight: mh } }
    p.fontSize = letra.current
    setPos(prev => (prev && ['top', 'left', 'maxHeight', 'fontSize'].every(k => prev[k] === p[k]) ? prev : p))
  }

  useLayoutEffect(() => {
    if (modo) { ajustarLetra(); ubicar() }
    else setPos(null)
  }, [modo])

  useEffect(() => {
    if (!modo) return
    window.dispatchEvent(new CustomEvent(EVENTO, { detail: id }))
    const otroAbierto = e => { if (e.detail !== id) cerrar() }
    // En captura y sin propagar: Escape cierra solo el cuadro, no el modo presentación (Presentacion.jsx)
    const tecla = e => { if (e.key === 'Escape') { e.stopPropagation(); cerrar() } }
    const alRedimensionar = () => { ajustarLetra(); ubicar() }
    const afuera = e => {
      if (anclaRef.current?.contains(e.target) || cuadroRef.current?.contains(e.target)) return
      cerrar()
    }
    window.addEventListener(EVENTO, otroAbierto)
    window.addEventListener('keydown', tecla, true)
    document.addEventListener('pointerdown', afuera)
    window.addEventListener('scroll', ubicar, true)
    window.addEventListener('resize', alRedimensionar)
    return () => {
      window.removeEventListener(EVENTO, otroAbierto)
      window.removeEventListener('keydown', tecla, true)
      document.removeEventListener('pointerdown', afuera)
      window.removeEventListener('scroll', ubicar, true)
      window.removeEventListener('resize', alRedimensionar)
    }
  }, [modo])

  const varios = detalle.renglones?.length > 1

  return (
    <>
      <div
        ref={anclaRef}
        className={`dtf-ancla${modo ? ' dtf-ancla--abierta' : ''}`}
        tabIndex={0}
        role="button"
        aria-expanded={!!modo}
        aria-controls={modo ? id : undefined}
        aria-describedby={modo ? `${id}-titulo` : undefined}
        onMouseEnter={abrir}
        onMouseLeave={soltar}
        onFocus={abrir}
        onBlur={soltar}
        onClick={alternar}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); alternar() }
        }}
      >
        <Formula tex={tex} block />
      </div>

      {modo && createPortal(
        <div
          ref={cuadroRef}
          id={id}
          role="dialog"
          aria-labelledby={`${id}-titulo`}
          className={`dtf-cuadro${modo === 'fijo' ? ' dtf-cuadro--fijo' : ''}`}
          style={pos ?? { top: 0, left: 0, visibility: 'hidden' }}
          onMouseEnter={abrir}
          onMouseLeave={soltar}
        >
          <div className="dtf-titulo" id={`${id}-titulo`}><MathText>{detalle.titulo}</MathText></div>
          {modo === 'fijo' && (
            <button className="dtf-cerrar" onClick={cerrar} aria-label="Cerrar" title="Cerrar (Esc)">✕</button>
          )}
          {detalle.intro && <p className="dtf-intro"><MathText>{detalle.intro}</MathText></p>}
          {detalle.renglones?.length > 0 && (
            <ol className={`dtf-renglones${varios ? '' : ' dtf-renglones--uno'}`}>
              {detalle.renglones.map((r, i) => (
                <li key={i} className="dtf-renglon">
                  {varios && <span className="dtf-num" aria-hidden="true">{i + 1}</span>}
                  <div className="dtf-cuerpo">
                    {r.texto && <p className="dtf-texto"><MathText>{r.texto}</MathText></p>}
                    {r.tex && <Formula tex={r.tex} block className="dtf-formula" />}
                    {r.cierre && <p className="dtf-texto dtf-texto--cierre"><MathText>{r.cierre}</MathText></p>}
                  </div>
                </li>
              ))}
            </ol>
          )}
          {detalle.nota && <p className="dtf-nota"><MathText>{detalle.nota}</MathText></p>}
        </div>,
        document.body,
      )}
    </>
  )
}
