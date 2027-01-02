import Skeleton from '../components/Skeleton'
import {useEffect,useRef,useState} from 'react'
import {useOutletContext,useSearchParams} from 'react-router-dom'
import {Dialog} from '../components/GoalHistory'
import {clock,key,date,shift,weekDays,icons,colors,presets,examples} from '../services/planner'
import './Planner.css'

const minutes=s=>Number(s.slice(0,2))*60+Number(s.slice(3))
const label=(day,format)=>date(day).toLocaleDateString('es-CO',format)
const hours=Array.from({length:24},(_,i)=>i*60)
const weekdays=[1,2,3,4,5,6,0]
const forDay=(plan,day)=>plan.bookings.filter(b=>b.date===day).sort((a,b)=>a.start-b.start)

function Booking({slot,plan,commit,fail,busy}) {
  const types=[...presets,...plan.types]
  const [type,setType]=useState(types.findIndex(t=>t.name===slot.name && t.icon===slot.icon))
  const [icon,setIcon]=useState(slot.icon)
  const [alarm,setAlarm]=useState(slot.alarm)
  const [days,setDays]=useState(slot.days)
  const [midnight,setMidnight]=useState(slot.end===1440)
  const [remove,setRemove]=useState(false)
  const rest=plan.bookings.filter(b=>b.id!==slot.id)
  function submit(e) {
    e.preventDefault()
    const data=Object.fromEntries(new FormData(e.currentTarget))
    const activity=types[type] || {name:data.name.trim(),icon}
    const start=minutes(data.start)
    const end=midnight?1440:minutes(data.end)
    if(!activity.name || end<=start) return fail('Elige una actividad y una hora de fin posterior al inicio.')
    if(type===-1 && types.some(t=>t.name.toLowerCase()===activity.name.toLowerCase())) return fail('Esta actividad ya existe. Selecciónala en la lista.')
    const booking={...activity,id:slot.id || crypto.randomUUID(),date:data.date,start,end,alarm,days:alarm?days:[]}
    if(alarm && !days.length && +new Date(data.date+'T'+data.start)<Date.now()-60000) return fail('Para una alarma única selecciona una hora futura.')
    commit({bookings:[...rest,booking],...(type===-1?{types:[...plan.types,activity]}:{})},data.date)
  }
  if(remove) return <div className="plan-row"><p>¿Eliminar esta reserva y su alarma?</p>
    <button onClick={()=>setRemove(false)}>Cancelar</button>
    <button disabled={busy} onClick={()=>commit({bookings:rest})}>Sí, eliminar</button></div>
  return <form onSubmit={submit}>
    <label>Actividad<select value={type} onChange={e=>setType(+e.target.value)}>
      {types.map((t,i)=><option key={i} value={i}>{icons[t.icon]} {t.name}</option>)}
      <option value="-1">＋ Crear actividad</option>
    </select></label>
    {type===-1 && <>
      <label>Nombre de la actividad<input name="name" required maxLength={60} placeholder="Ej. Clase de guitarra"/></label>
      <div className="plan-row">{icons.map((symbol,i)=><button key={symbol} type="button" aria-pressed={icon===i}
        aria-label={'Icono '+presets[i].name} onClick={()=>setIcon(i)}>{symbol}</button>)}</div>
    </>}
    <label>Fecha<input type="date" name="date" required defaultValue={slot.date}/></label>
    <div className="plan-times">
      <label>Inicio<input type="time" name="start" required defaultValue={clock(slot.start)}/></label>
      <label>Fin<input type="time" name="end" disabled={midnight} required defaultValue={clock(slot.end%1440)}/></label>
    </div>
    <label className="g-check"><input type="checkbox" checked={midnight} onChange={e=>setMidnight(e.target.checked)}/>Terminar a medianoche</label>
    <label className="g-check"><input type="checkbox" checked={alarm} onChange={e=>setAlarm(e.target.checked)}/>¿Activar una alarma al empezar?</label>
    {alarm && <>
      <label>Frecuencia del aviso<select value={days.length?'repeat':'once'} onChange={e=>setDays(e.target.value==='once'?[]:weekdays)}>
        <option value="once">Solo esta ocasión</option><option value="repeat">Repetir por días</option>
      </select></label>
      {days.length>0 && <div className="plan-row">{weekdays.map((d,i)=><button type="button" key={d}
        aria-pressed={days.includes(d)} disabled={days.length===1 && days[0]===d}
        onClick={()=>setDays(days.includes(d)?days.filter(n=>n!==d):[...days,d])}>{['Lu','Ma','Mi','Ju','Vi','Sá','Do'][i]}</button>)}</div>}
      <p>El aviso funciona con la aplicación abierta. Solo se repite la alarma, desde la fecha elegida.</p>
    </>}
    <button className="create" disabled={busy}>Guardar reserva</button>
    {slot.id && <button type="button" disabled={busy} onClick={()=>setRemove(true)}>Eliminar reserva</button>}
  </form>
}

function Templates({plan,day,commit,busy,fail}) {
  const today=forDay(plan,day)
  const [chosen,choose]=useState(0)
  const options=[...examples,...plan.templates]
  const template=options[chosen]
  function save(e) {
    e.preventDefault()
    const name=new FormData(e.currentTarget).get('name').trim()
    if(!name || options.some(t=>t.name.toLowerCase()===name.toLowerCase())) return fail('Elige un nombre nuevo.')
    const slots=today.map(({name,icon,start,end,alarm})=>({name,icon,start,end,alarm,days:[]}))
    commit({templates:[...plan.templates,{name,slots}]})
  }
  function apply(e) {
    e.preventDefault()
    const data=new FormData(e.currentTarget)
    const target=data.get('target')
    const copies=template.slots.map(s=>({...s,id:crypto.randomUUID(),date:target,alarm:s.alarm && data.has('alerts')}))
    if(copies.some(s=>s.alarm && +new Date(target+'T'+clock(s.start))<Date.now()-60000)) return fail('Elige una fecha futura o desactiva los avisos de la plantilla.')
    commit({bookings:[...plan.bookings,...copies]},target)
  }
  return <>
    <form onSubmit={apply}>
      <label>Plantilla<select value={chosen} onChange={e=>choose(+e.target.value)}>
        {options.map((t,i)=><option key={i} value={i}>{t.name}</option>)}
      </select></label>
      <div className="plan-preview">{template.slots.map(s=><p key={s.start}>{clock(s.start)} – {clock(s.end)} · {icons[s.icon]} {s.name}</p>)}</div>
      <label>Aplicar al día<input type="date" required name="target" defaultValue={day}/></label>
      {template.slots.some(s=>s.alarm) && <label className="g-check"><input name="alerts" type="checkbox"/>Copiar avisos como alarmas únicas</label>}
      <button disabled={busy} className="create">Aplicar sin reemplazar reservas</button>
      {chosen>=examples.length && <button type="button" disabled={busy} onClick={()=>commit({templates:plan.templates.filter(t=>t!==template)})}>Eliminar plantilla</button>}
    </form>
    <hr/>
    <form onSubmit={save}>
      <strong>Guardar el {label(day,{day:'numeric',month:'long'})} como plantilla</strong>
      {today.length?<><input name="name" aria-label="Nombre de plantilla" placeholder="Ej. Día de oficina" required maxLength={60}/>
        <button disabled={busy}>Guardar plantilla · {today.length} bloques</button></>:<p>Primero añade reservas a este día.</p>}
    </form>
  </>
}

export default function Planner() {
  const {plan,savePlan,planFailed,now}=useOutletContext()
  const [query]=useSearchParams()
  const today=key(new Date(now))
  const initial=query.get('dia')
  const [day,setDay]=useState(initial && key(date(initial))===initial?initial:today)
  const [weekly,setWeekly]=useState(false)
  const [modal,show]=useState(null)
  const [error,fail]=useState('')
  const [busy,setBusy]=useState(false)
  const scroll=useRef(null)
  const dates=weekly?weekDays(day):[day]
  const ready=!!plan
  const visible=plan?dates.flatMap(d=>forDay(plan,d)):[]
  useEffect(()=>{
    if(scroll.current) scroll.current.scrollTop=7*60
  },[ready])
  if(!plan) return planFailed?<p role="alert">No se pudo cargar el calendario. Recarga la página.</p>:<Skeleton kind="calendar" label="Cargando calendario"/>
  function open(value) {fail('');show(value)}
  function reserve(d,start) {
    open({...presets[0],date:d,start,end:start+60,alarm:false,days:[]})
  }
  async function commit(changes,target) {
    setBusy(true)
    fail('')
    try {
      await savePlan(changes)
      if(target)setDay(target)
      show(null)
    } catch(err) {fail(err.message)}
    finally {setBusy(false)}
  }
  const time=new Date(now)
  return <section className="planner">
    <div className="plan-row"><h1>Calendario</h1>
      <button onClick={()=>open('templates')}>Plantillas</button>
      <button className="create" onClick={()=>reserve(day,540)}>＋ Reservar</button>
    </div>
    <div className="plan-row">
      <button aria-pressed={!weekly} onClick={()=>setWeekly(false)}>Día</button>
      <button aria-pressed={weekly} onClick={()=>setWeekly(true)}>Semana</button>
      <button onClick={()=>setDay(today)}>Hoy</button>
      <button aria-label="Anterior" onClick={()=>setDay(shift(day,weekly?-7:-1))}>‹</button>
      <input aria-label="Fecha seleccionada" type="date" value={day} onChange={e=>{if(e.target.value)setDay(e.target.value)}}/>
      <button aria-label="Siguiente" onClick={()=>setDay(shift(day,weekly?7:1))}>›</button>
    </div>
    <p>Selecciona una hora libre para reservar o un bloque para editarlo.</p>
    {visible.length>0 && <details className="plan-list">
      <summary>Reservas de {weekly?'la semana':'este día'} · {visible.length}</summary>
      {visible.map(b=><button key={b.id} onClick={()=>open(b)}>
        <span>{weekly && label(b.date,{weekday:'short',day:'numeric'})} {clock(b.start)} – {clock(b.end)}</span>
        <strong>{icons[b.icon]} {b.name} {b.alarm?'🔔':''}</strong>
      </button>)}
    </details>}
    <div className="plan-scroll" ref={scroll}>
      <div className="plan-grid" style={{'--days':dates.length}}>
        <div className="plan-rail"><b>Hora</b>{hours.map(h=><span key={h}>{clock(h)}</span>)}</div>
        {dates.map(d=><div className="plan-day" key={d}>
          <button className="plan-date" aria-pressed={d===day} onClick={()=>{setDay(d);setWeekly(false)}}>
            {label(d,{weekday:'short',day:'numeric',month:'short'})}</button>
          <div className="plan-slots">
            {hours.map(h=><button className="plan-hour" key={h} aria-label={'Reservar '+d+' '+clock(h)} onClick={()=>reserve(d,h)}/>)}
            {visible.filter(b=>b.date===d).map(b=><button className="plan-block" key={b.id} title={b.name+' · '+clock(b.start)+' – '+clock(b.end)}
              style={{top:b.start,height:b.end-b.start,background:colors[b.icon]}} onClick={()=>open(b)}>
              {icons[b.icon]} {b.name} {b.alarm?'🔔':''} · {clock(b.start)} – {clock(b.end)}</button>)}
            {d===today && <div className="plan-now" style={{top:time.getHours()*60+time.getMinutes()}}/>}
          </div>
        </div>)}
      </div>
    </div>
    {modal && <Dialog title={modal==='templates'?'Plantillas de día':modal.id?'Editar reserva':'Nueva reserva'} close={()=>{if(!busy)show(null)}}>
      {modal==='templates'?<Templates {...{plan,day,commit,busy,fail}}/>:<Booking slot={modal} {...{plan,commit,busy,fail}}/>}
      {error && <p role="alert">{error}</p>}
    </Dialog>}
  </section>
}
