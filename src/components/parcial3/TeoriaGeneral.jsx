import { useContext } from 'react'
import TeoriaApunte from '../parcial2/teoria/TeoriaApunte'
import { RutaContext, navegar } from '../../router'
import { rutaPreguntas } from '../../navegacion'
import '../parcial2/Parcial2.css'

// Apunte común a todo el parcial (principios, entropía, calorimetría, transmisión del calor)
// y preguntas de los dos ejercicios + generales, con su origen. Se completan más adelante:
// mientras estén vacíos, TeoriaApunte muestra "Contenido en preparación".
const SECCIONES = []
const TODAS_LAS_PREGUNTAS = []

export default function TeoriaGeneral() {
  // Lista / configuración / simulacro siguen a la URL (#/parcial3/teoria/simulacro/...)
  const ruta = useContext(RutaContext)
  const onVista = (vista, opciones) => navegar(rutaPreguntas(ruta.rutaTeoria, vista), opciones)

  return (
    <div className="p2-root">
      <p className="cc2-subtitle">
        Conceptos comunes a todo el parcial y simulacro con las preguntas de los dos ejercicios.
      </p>
      <TeoriaApunte
        secciones={SECCIONES}
        preguntas={TODAS_LAS_PREGUNTAS}
        vista={ruta?.vista ?? 'lista'}
        onVista={onVista}
      />
    </div>
  )
}
