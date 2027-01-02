import {Link} from 'react-router-dom'
import Dropdown from '../Dropdown'
import {useState} from 'react'
import AlarmModal,{frequency} from './AlarmModalComponents/AlarmModal'
import ConfirmDialog from '../ConfirmDialog'
import {Dialog} from '../GoalHistory'
import {minute,resume,pauseUntil} from '../../services/alarmClock'

export function when(time,now) {
  const date=new Date(time)
  const label=date.toDateString()===new Date(now).toDateString()?'Hoy':
    date.toLocaleDateString('es-CO',{weekday:'short',day:'numeric',month:'short'})
  return label+' · '+date.toTimeString().slice(0,5)
}

export default function Alarm({alarm:a,next,context}) {
  const {saveAlarm,now,changeGoal,goalBusy}=context
  const [modal,show]=useState('')
  const close=()=>show('')
  const paused=a.resumeAt>now
  const tomorrow=new Date(now)
  tomorrow.setDate(tomorrow.getDate()+1)
  const min=[tomorrow.getFullYear(),String(tomorrow.getMonth()+1).padStart(2,'0'),String(tomorrow.getDate()).padStart(2,'0')].join('-')
  function save(value) {
    saveAlarm(value)
    close()
  }
  return <article className="alarm-card" data-muted={!next || paused}>
    <div className="alarm-top">
      <Dropdown label={<strong>{a.alarmTime}</strong>} ariaLabel={a.alarmTime+' · Opciones de '+a.alarmName}>
        {collapse=><div className="alarm-options">
          {a.calendar?<Link to={'/calendario?dia='+a.calendar}>Editar en calendario</Link>:<button onClick={()=>{collapse();show('edit')}}>{a.goalId?'Días de aviso':'Editar'}</button>}
          {next && (!a.calendar || a.days.length>0) && (paused?<button onClick={()=>{collapse();save(resume(a,Date.now()))}}>Reanudar</button>:
            <button onClick={()=>{collapse();show('pause')}}>Pausar</button>)}
          {!a.calendar && !a.goalId && <button className="alarm-delete" onClick={()=>{collapse();show('delete')}}>Eliminar</button>}
        </div>}
      </Dropdown>
      <button className="alarm-switch" role="switch" aria-label={'Activar aviso de '+a.alarmName}
        aria-checked={!!next} onClick={()=>save(next?{...a,enabled:false,resumeAt:null,snooze:null}:resume(a,Date.now()))}/>
    </div>
    <h2>{a.alarmName}</h2>
    <p>{a.calendar?'Calendario · ':a.goalId?'Meta diaria · ':''}{frequency(a.days)}</p>
    <p className="alarm-status">{!next?(a.enabled?'Finalizada':'Desactivada'):
      (paused?'En pausa · Próxima':next===a.snooze?'Pospuesta':'Próxima')+' · '+when(next,now)}</p>
      {a.goalId && <button disabled={goalBusy} onClick={()=>changeGoal('PATCH',a.goalId,{done:!a.done})}>
        {a.done?'✓ Cumplida · Deshacer':'Confirmar hábito'}</button>}
    {modal==='edit' && <AlarmModal alarm={a} close={close} save={save}/>}
    {modal==='delete' && <ConfirmDialog title="¿Eliminar alarma?" danger confirmLabel="Eliminar"
      onCancel={close} onConfirm={()=>saveAlarm(a,true)}>Se eliminará «{a.alarmName}» y su programación.</ConfirmDialog>}
    {modal==='pause' && <Dialog title="Pausar avisos" close={close}>
      <form onSubmit={e=>{
        e.preventDefault()
        save(pauseUntil(a,+new Date(new FormData(e.currentTarget).get('until')+'T00:00')))
      }}>
        <strong>{a.alarmName}</strong>
        {a.days.length>0 && <button type="button" onClick={()=>save(pauseUntil(a,next+minute))}>Omitir próximo aviso · {when(next,now)}</button>}
        <label>Reanudar desde<input type="date" name="until" required min={min} defaultValue={min}/></label>
        <p>{a.days.length?'Volverá a sonar el primer día programado a partir de esa fecha.':'El aviso se moverá a esa fecha a la misma hora.'}</p>
        <button className="create">Guardar pausa</button>
      </form>
    </Dialog>}
  </article>
}
