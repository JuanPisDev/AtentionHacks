import {useEffect} from 'react'
import {Dialog} from '../GoalHistory'
import alarmSound from '../../assets/media/alarmSound.mp3'
import {minute,nextAlarm} from '../../services/alarmClock'

export default function Reminder({alarms,now,saveAlarm,soundEnabled,goals}) {
  const active=alarms.filter(a=>!a.done && nextAlarm(a,now)===now)
  const ringing=active.length>0
  useEffect(()=>{
    if(!ringing || !soundEnabled) return
    const sound=new Audio(alarmSound)
    sound.loop=true
    sound.play().catch(()=>{})
    return ()=>sound.pause()
  },[ringing,soundEnabled])

  function stop(a,delay=0) {
    saveAlarm({...a,dismissed:now,snooze:delay?now+delay*minute:null})
  }
  return ringing && <Dialog title={'Alarma · '+new Date(now).toTimeString().slice(0,5)}
    close={()=>active.forEach(a=>stop(a))}>
    {active.map(a=><div key={a.id} className="alarm-notice" role="alert">
      <h3>{a.alarmName}</h3>
      {a.goalId && <button disabled={goals.goalBusy} onClick={()=>goals.changeGoal('PATCH',a.goalId,{done:true})}>Confirmar hábito</button>}
      <button onClick={()=>stop(a,10)}>Posponer 10 min</button>
      <button onClick={()=>stop(a)}>Detener</button>
    </div>)}
  </Dialog>
}
