const pad=n=>String(n).padStart(2,'0')
export const clock=n=>pad(Math.floor(n/60))+':'+pad(n%60)
export const key=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')
export const date=s=>new Date(s+'T12:00')
export function shift(day,n) {
  const d=date(day)
  d.setDate(d.getDate()+n)
  return key(d)
}
export function weekDays(day) {
  const start=shift(day,-((date(day).getDay()+6)%7))
  return Array.from({length:7},(_,i)=>shift(start,i))
}
export function calendarAlarms(plan,saved,now) {
  return (plan?.bookings || []).filter(b=>b.alarm).map(b=>{
    const alarmTime=clock(b.start)
    const due=+new Date(b.date+'T'+alarmTime)
    const id='calendar-'+b.id+'-'+due+'-'+b.days.join('')
    const prefs=saved.find(a=>a.id===id)
    return {id,calendar:b.date,alarmTime,alarmName:b.name,days:b.days,due,enabled:true,
      ...prefs,notBefore:due}
  }).filter(a=>a.days.length || Math.max(a.due,a.snooze||0)>=now)
}
export const icons=['💼','☕','📖','🌿','🏃','🍽️','🏠','⭐']
export const colors=['#ccefe3','#ffe6cf','#e0e5ff','#daf0ca','#caeafa','#ffe7ac','#f8dce7','#ece0fa']
export const presets=['Trabajo','Descanso','Estudio','Meditación','Ejercicio','Almuerzo','Tiempo personal','Reunión'].map((name,icon)=>({name,icon}))
const block=(icon,start,end)=>({...presets[icon],start:start*60,end:end*60,alarm:false,days:[]})
export const examples=[
  {name:'Día de trabajo',slots:[block(0,8,12),block(5,12,13),block(0,13,17)]},
  {name:'Media jornada',slots:[block(0,8,12),block(5,12,13)]},
  {name:'Día libre',slots:[block(4,9,10),block(6,10,12),block(5,12,13)]}
]
