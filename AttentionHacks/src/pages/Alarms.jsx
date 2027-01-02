import Skeleton from '../components/Skeleton'
import {useOutletContext} from 'react-router-dom'
import {useState} from 'react'
import Alarm,{when} from '../components/AlarmsComponents/Alarm'
import AlarmModal from '../components/AlarmsComponents/AlarmModalComponents/AlarmModal'
import ToolIllustration from '../components/ToolIllustrations'
import {nextAlarm} from '../services/alarmClock'
import './Alarms.css'

export default function Alarms() {
  const context=useOutletContext()
  const {reminders,saveAlarm,now,profile,failed,reload}=context
  const {plan,planFailed,goalData,goalError}=context
  const [creating,show]=useState(false)
  const rows=reminders.map(alarm=>({alarm,next:nextAlarm(alarm,now)}))
    .sort((a,b)=>(a.next??Infinity)-(b.next??Infinity)||a.alarm.alarmName.localeCompare(b.alarm.alarmName))
  const first=rows[0]
  if(!profile) return failed?<button onClick={reload}>Reintentar cargar alarmas</button>:<Skeleton kind="alarms" label="Cargando alarmas"/>
  if((!plan && !planFailed)||(!goalData && !goalError)) return <Skeleton kind="alarms" label="Cargando avisos"/>
  return <section className="alarm-page">
    {(planFailed || goalError) && <p role="alert">No se pudieron cargar todos los avisos. Recarga la página.</p>}
    <div className="alarm-top"><h1>Alarmas</h1><button className="create" onClick={()=>show(true)}>+ Nueva alarma</button></div>
    <div className="alarm-hero">
      <div>
        <small>{first?.next?'Próximo aviso · '+when(first.next,now):'Sin avisos programados'}</small>
        <h2>{first?.next?first.alarm.alarmName:'Reserva un momento para tus hábitos'}</h2>
        <p>Mantén la aplicación abierta para recibir avisos. La programación se guarda en este navegador.</p>
        {!profile.alarm_sound && <p>Sonido desactivado en tu perfil.</p>}
      </div>
      <ToolIllustration tool="alarms"/>
    </div>
    <div className="alarm-list">
      {rows.map(row=><Alarm key={row.alarm.id} {...row} context={context}/>)}
    </div>
    {creating && <AlarmModal alarm={{}} close={()=>show(false)} save={a=>{saveAlarm(a);show(false)}}/>}
  </section>
}
