import {useState} from 'react'
import {Dialog} from '../../GoalHistory'
import {week,nextTime} from '../../../services/alarmClock'

const names=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado']
export function frequency(days) {
  if(!days.length) return 'Una vez'
  if(days.length===7) return 'Todos los días'
  if(days.join()==='1,2,3,4,5') return 'Lunes a viernes'
  if(days.join()==='6,0') return 'Fin de semana'
  return days.map(d=>names[d].slice(0,3)).join(' · ')
}

export default function AlarmModal({alarm,close,save}) {
  const [days,setDays]=useState(alarm.days || week)
  const [once,setOnce]=useState(alarm.days?.length===0)
  function submit(event) {
    event.preventDefault()
    const data=new FormData(event.currentTarget)
    const alarmTime=data.get('time')
    const due=once?nextTime(alarmTime,Math.max(Date.now(),alarm.resumeAt||0)):null
    save({...alarm,id:alarm.id || crypto.randomUUID(),alarmTime,alarmName:data.get('name').trim(),
      days:once?[]:days,due,enabled:alarm.enabled!==false,snooze:null})
  }
  return <Dialog title={alarm.goalId?'Días de aviso':alarm.id?'Editar alarma':'Nueva alarma'} close={close}>
    <form onSubmit={submit} className="alarm-form">
      <label>Nombre<input name="name" required maxLength={80} pattern=".*\S.*" readOnly={!!alarm.goalId} defaultValue={alarm.alarmName}/></label>
      <label>Hora<input name="time" type="time" required readOnly={!!alarm.goalId} defaultValue={alarm.alarmTime}/></label>
      {alarm.goalId && <p>Estos días solo cambian los avisos. Tu meta sigue siendo diaria.</p>}
      <div className="alarm-options">
        {!alarm.goalId && <button type="button" aria-pressed={once} onClick={()=>setOnce(true)}>Una vez</button>}
        {[week,week.slice(0,5),[6,0]].map(group=><button type="button" key={group.join()}
          aria-pressed={!once && days.join()===group.join()} onClick={()=>{setOnce(false);setDays(group)}}>
          {frequency(group)}</button>)}
      </div>
      <div className="alarm-week" role="group" aria-label="Días de repetición">
        {week.map(d=><button type="button" key={d} aria-label={names[d]} aria-pressed={!once && days.includes(d)}
          onClick={()=>{
            setDays(once?[d]:week.filter(n=>n===d?!days.includes(n):days.includes(n)))
            setOnce(false)
          }}>{names[d].slice(0,2)}</button>)}
      </div>
      {!once && !days.length && <p role="alert">Selecciona al menos un día.</p>}
      <button className="create" disabled={!once && !days.length}>Guardar alarma</button>
    </form>
  </Dialog>
}
