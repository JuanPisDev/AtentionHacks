export const week=[1,2,3,4,5,6,0]
export const minute=60000
export const floorMinute=t=>Math.floor(t/minute)*minute

export function nextTime(time,from) {
  const date=new Date(from)
  const [hour,min]=time.split(':').map(Number)
  date.setHours(hour,min,0,0)
  if(+date<from) date.setDate(date.getDate()+1)
  return +date
}

export function normalize(a,now) {
  const days=a.days ?? (a.repeatMode==='YES'?week:[])
  return {...a,days,enabled:a.enabled!==false,
    due:days.length?null:a.due || nextTime(a.alarmTime,now)}
}

export function nextAlarm(a,now) {
  if(!a.enabled) return null
  const tomorrow=new Date(now)
  tomorrow.setHours(24,0,0,0)
  const start=Math.max(a.done?+tomorrow:floorMinute(now),a.notBefore||0,a.resumeAt||0,(a.dismissed||0)+minute)
  const snooze=a.snooze>=start?a.snooze:null
  if(!a.days.length) return snooze || (a.due>=start?a.due:null)
  const date=new Date(nextTime(a.alarmTime,start))
  for(let i=0;i<7 && !a.days.includes(date.getDay());i++) date.setDate(date.getDate()+1)
  if(!a.days.includes(date.getDay())) return null
  return snooze?Math.min(+date,snooze):+date
}

export function resume(a,now) {
  return {...a,enabled:true,resumeAt:null,snooze:null,
    due:a.calendar?a.due:a.days.length?null:nextTime(a.alarmTime,now)}
}

export function pauseUntil(a,date) {
  return {...a,resumeAt:date,snooze:null,due:a.calendar?a.due:a.days.length?null:nextTime(a.alarmTime,date)}
}

export function readAlarms(key) {
  try {
    const raw=localStorage.getItem(key) ?? localStorage.getItem('myAlarms')
    if(!raw) return []
    const saved=JSON.parse(raw)
    return saved.map(a=>normalize(a,Date.now()))
  } catch { return [] }
}

export function withHabits(saved,goals) {
  const habits=goals.filter(g=>g.kind==='alarm').map(g=>{
    const id='habit-'+g.id
    return {enabled:true,days:week,...saved.find(a=>a.id===id),id,goalId:g.id,
      alarmTime:g.alarm_time.slice(0,5),alarmName:g.title,done:g.done}
  })
  return [...saved.filter(a=>!a.goalId),...habits]
}
