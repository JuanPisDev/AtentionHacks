import Skeleton from './Skeleton'
import {useEffect,useRef,useState} from 'react'
import {useOutletContext,useParams} from 'react-router-dom'
import {api} from '../services/api'
import './Goals.css'

const date = key=>new Date(key+'T12:00:00')
const keyOf = day=>[day.getFullYear(),String(day.getMonth()+1).padStart(2,'0'),String(day.getDate()).padStart(2,'0')].join('-')
const full = key=>date(key).toLocaleDateString('es-CO',{day:'numeric',month:'long',year:'numeric'})
const count = row=>row ? row.goals.length+row.focus_count+row.meditation_count+row.tasks : 0
const weekdays = ['L','M','X','J','V','S','D']

export function Dialog({title,close,children}) {
  const ref = useRef(null)
  useEffect(()=>{ref.current.showModal()},[])
  return <dialog ref={ref} onCancel={close} className="goal-dialog" aria-label={title}>
    <div className="g-row"><h2>{title}</h2><button aria-label="Cerrar" onClick={close}>×</button></div>
    {children}
  </dialog>
}

function Details({day,row}) {
  return <div className="daily-detail" aria-live="polite">
    <strong>{full(day)}</strong>
    {!count(row)?<p>Sin actividad registrada.</p>:<>
      <p>{row.goals.length ? '✓ '+row.goals.join(' · ') : 'Sin metas cumplidas'}</p>
      <p>{row.focus_count} bloques de enfoque ({row.focus_minutes} min) · {row.meditation_count} meditaciones ({row.meditation_minutes} min) · {row.tasks} tareas realizadas</p>
    </>}
  </div>
}

export function Calendar({data,close}) {
  const {today,start,history}=data
  const [selected,select]=useState(today)
  const month=selected.slice(0,7)
  const first=date(month+'-01')
  const offset=(first.getDay()+6)%7
  const length=new Date(first.getFullYear(),first.getMonth()+1,0).getDate()
  function step(n) {
    const destination=keyOf(new Date(first.getFullYear(),first.getMonth()+n,1))
    select(destination<start?start:destination)
  }
  return <Dialog title="Tu calendario de rachas" close={close}>
    <div className="calendar-summary"><b>{data.streak} {data.streak===1?'día':'días'} en racha</b><span>Récord de {data.best} {data.best===1?'día':'días'}</span></div>
    <div className="g-row month-nav">
      <button aria-label="Mes anterior" disabled={month===start.slice(0,7)} onClick={()=>step(-1)}>‹</button>
      <strong>{first.toLocaleDateString('es-CO',{month:'long',year:'numeric'})}</strong>
      <button aria-label="Mes siguiente" disabled={month===today.slice(0,7)} onClick={()=>step(1)}>›</button>
    </div>
    <div className="month-grid" key={month}>
      {weekdays.map(w=><b key={w}>{w}</b>)}
      {Array.from({length},(_,i)=>{
        const day=month+'-'+String(i+1).padStart(2,'0')
        const done=history[day]?.goals.length>0
        return <button key={day} className={done?'earned':''} aria-pressed={selected===day}
          aria-label={full(day)+(done?', meta cumplida':'')} disabled={day<start||day>today}
          style={{gridColumn:i===0?offset+1:undefined,animationDelay:i*9+'ms'}}
          onClick={()=>select(day)}>{i+1}</button>
      })}
    </div>
    <div className="g-row history-links"><button onClick={()=>select(start)}>Desde {full(start)}</button>
      <button onClick={()=>select(today)}>Hoy</button></div>
    <Details day={selected} row={history[selected]}/>
  </Dialog>
}

export function Heatmap() {
  const {goalData:data,goalError}=useOutletContext()
  const [selected,select]=useState(null)
  const [calendar,show]=useState(false)
  const scroll=useRef(null)
  const today=data?.today
  useEffect(()=>{if (scroll.current) scroll.current.scrollLeft=scroll.current.scrollWidth},[today])
  if (!data) return goalError?<p role="alert">{goalError}</p>:<Skeleton kind="heat" label="Cargando actividad anual"/>
  const days=[]
  const cursor=date(today)
  cursor.setDate(cursor.getDate()-363)
  while (cursor.getDay()!==1) cursor.setDate(cursor.getDate()-1)
  while (keyOf(cursor)<=today) {
    days.push(keyOf(cursor))
    cursor.setDate(cursor.getDate()+1)
  }
  const current=selected || today
  return <section className="heat">
    <div className="g-row"><h2>Actividad del último año</h2><button onClick={()=>show(true)}>Calendario</button></div>
    <p>{data.streak} {data.streak===1?'día':'días'} en racha · Récord de {data.best} {data.best===1?'día':'días'}</p>
    <div className="heat-scroll" ref={scroll}>
      <div className="heat-matrix">
        <div className="heat-labels" aria-hidden="true">
          {weekdays.map(w=><span key={w}>{w}</span>)}
        </div>
        <div className="heat-grid">
        {days.map(day=>{
          const n=count(data.history[day])
          const text=full(day)+' · '+n+' actividades'
          const month=date(day)
          const showMonth=month.getDay()===1 && month.getDate()<=7 && day<days[days.length-15]
          return <button key={day} disabled={day<data.start} title={text} aria-label={text}
            data-month={showMonth?month.toLocaleDateString('es-CO',{month:'short'}):undefined}
            aria-pressed={day===current} data-level={Math.min(n,4)} onClick={()=>select(day)}/>
        })}
        </div>
      </div>
    </div>
    <div className="heat-key">Menos {[0,1,2,3,4].map(n=><i key={n} data-level={n}/>)} Más</div>
    <p>Se suman las metas cumplidas, los bloques de enfoque, las meditaciones y las tareas terminadas.</p>
    <Details day={current} row={data.history[current]}/>
    {calendar && <Calendar data={data} close={()=>show(false)}/>}
  </section>
}

function Trophy({award}) {
  return <div className="trophy">
    <small>Logro · {full(award.date)}</small><h2>{award.title}</h2>
    <p>{award.target} {award.target===1?'día':'días'} de constancia</p>
  </div>
}

export function Achievements() {
  const {goalData,changeGoal,goalBusy,goalError}=useOutletContext()
  return <>
    <h2>Logros</h2>
    <p>Los logros personales solo los ves tú. Un enlace público muestra el título, los días y la fecha. Al volverlo personal se desactiva el enlace.</p>
    {goalError && <p role="alert">{goalError}</p>}
    {!goalData && !goalError && <Skeleton kind="award" label="Cargando logros"/>}
    {goalData?.achievements.length===0 && <p>Cuando alcances una meta, elige «Guardar logro» en Inicio.</p>}
    {goalData?.achievements.map(a=><article className="award" key={a.id}>
      <Trophy award={a}/>
      <div className="g-row">
        <button disabled={goalBusy} onClick={()=>changeGoal('PATCH',a.id,{action:'visibility',public:!a.public_id})}>
          {a.public_id?'Hacer personal':'Hacer público'}
        </button>
        {a.public_id && <a href={'/logros/'+a.public_id} target="_blank" rel="noreferrer">Abrir enlace público ↗</a>}
      </div>
      {a.public_id && <input aria-label="Enlace público" readOnly onFocus={e=>e.target.select()} value={location.origin+'/logros/'+a.public_id}/>}
    </article>)}
  </>
}

export function PublicAchievement() {
  const {token}=useParams()
  const [award,setAward]=useState(null)
  useEffect(()=>{
    let active=true
    fetch(api+'/achievements/'+encodeURIComponent(token)+'/').then(r=>r.ok?r.json():false)
      .then(data=>{if(active)setAward(data)}).catch(()=>{if(active)setAward(false)})
    return ()=>{active=false}
  },[token])
  return <main className="workspace"><h1>AttentionHacks</h1>
    {award?<Trophy award={award}/>:award===null?<Skeleton kind="award" label="Cargando logro"/>:<p>Este logro no está disponible.</p>}
  </main>
}
