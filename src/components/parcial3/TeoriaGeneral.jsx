import { useContext } from 'react'
import TeoriaApunte from '../parcial2/teoria/TeoriaApunte'
import { RutaContext, navegar } from '../../router'
import { rutaPreguntas } from '../../navegacion'
import * as general from './teoria/teoriaGeneral'
import * as otto from './otto/teoria/teoriaOtto'
import * as paredes from './paredes/teoria/teoriaParedes'
import '../parcial2/Parcial2.css'

// Todas las preguntas del parcial, con el ejercicio de origen para mostrarlo junto al tema
const TODAS_LAS_PREGUNTAS = [
  ...otto.PREGUNTAS.map(p => ({ ...p, origen: '1' })),
  ...paredes.PREGUNTAS.map(p => ({ ...p, origen: '2' })),
  ...general.PREGUNTAS.map(p => ({ ...p, origen: 'General' })),
]

export default function TeoriaGeneral() {
  // Lista / configuración / simulacro siguen a la URL (#/parcial3/teoria/simulacro/...):
  // se puede linkear y "atrás" vuelve al paso anterior
  const ruta = useContext(RutaContext)
  const onVista = (vista, opciones) => navegar(rutaPreguntas(ruta.rutaTeoria, vista), opciones)

  return (
    <div className="p2-root">
      <p className="cc2-subtitle">
        Conceptos comunes a todo el parcial y simulacro con las preguntas de los dos ejercicios.
      </p>
      <TeoriaApunte
        secciones={general.SECCIONES}
        preguntas={TODAS_LAS_PREGUNTAS}
        vista={ruta?.vista ?? 'lista'}
        onVista={onVista}
      />
    </div>
  )
}
