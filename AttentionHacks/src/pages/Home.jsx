import {columnLabel, isDoing} from '../services/kanbanLabels'
import ToolIllustration from '../components/ToolIllustrations'
import {Link, useOutletContext} from 'react-router-dom'
import {useEffect, useState} from 'react'
import {getLists} from '../services/kanbanApi'
import {request} from '../services/api'
import './Home.css'

const zone = () => '?tz=' + encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC')
const plural = n => n === 1 ? 'día' : 'días'

function Goals() {
  const {activityVersion} = useOutletContext()
  const [data,setData] = useState(null)
  const [busy,setBusy] = useState(false)
  const [editing,setEditing] = useState(false)
  const [error,setError] = useState('')
  const [revision,reload] = useState(0)

  useEffect(() => {
    let current = true
    const now = new Date()
    const midnight = new Date(now.getFullYear(),now.getMonth(),now.getDate()+1)
    const timer = setTimeout(()=>reload(n=>n+1),midnight-now+500)
    request('/goals/'+zone()).then(result=>{
      if (current) {setData(result);setError('')}
    }).catch(()=>{ if (current) setError('No se pudieron cargar las metas.') })
    return ()=>{current=false;clearTimeout(timer)}
  },[revision,activityVersion])

  async function change(method,id,values) {
    setBusy(true)
    setError('')
    try {
      const result = await request('/goals/'+(id ? id+'/' : '')+zone(),{method,body:JSON.stringify(values)})
      setData(result)
      if (method==='POST') setEditing(false)
    } catch {
      setError('No se pudo guardar el cambio. Comprueba tu conexión.')
    } finally {
      setBusy(false)
    }
  }

  const warning = error && <p role="alert">{error} <button onClick={()=>reload(n=>n+1)}>Actualizar</button></p>
  if (!data) return warning || <p role="status">Cargando tu racha…</p>
  const reached = data.focus>=data.daily_goal
  return <>
    <section className="streak">
      <div>
        <small>Racha actual</small>
        <h1>{data.streak} {plural(data.streak)} en racha</h1>
        <p>{data.week.at(-1).done ? '¡Hoy ya cuenta! Sigue mañana para mantener tu racha.' :
          'Cumple al menos una meta hoy para ' + (data.streak ? 'continuar tu racha.' : 'empezar tu racha.')}</p>
      </div>
      <div className="week-dots" aria-label="Últimos siete días">
        {data.week.map(({date,done})=>{
          const day = new Date(date+'T12:00:00')
          return <div key={date} aria-label={date+(done?' cumplido':' pendiente')}>
            {date===data.today?'Hoy':day.toLocaleDateString('es-CO',{weekday:'short'})}
            <b className={done?'hit':''}>{done?'✓':day.getDate()}</b>
          </div>
        })}
      </div>
    </section>
    <section className="goals">
      <div className="goal-heading"><h2>Mis metas</h2>
        <button className="create" aria-expanded={editing} disabled={busy} onClick={()=>setEditing(!editing)}>
          {editing?'Cancelar':'+ Nueva meta'}
        </button>
      </div>
      {warning}
      {editing && <form onSubmit={event=>{
        event.preventDefault()
        const values = Object.fromEntries(new FormData(event.currentTarget))
        change('POST',null,values)
      }}>
        <label>Meta diaria<input name="title" autoFocus placeholder="Leer 10 páginas" maxLength={80} required pattern={String.raw`.*\S.*`}/></label>
        <label>Días consecutivos<input name="target" type="number" min="1" max="3650" defaultValue="7" required/></label>
        <button type="submit" disabled={busy}>Crear meta</button>
      </form>}
      <div className="goal-grid">
        <article>
          <h3>Enfoque diario</h3>
          <p>{data.focus} / {data.daily_goal} min · {data.focus_streak} {plural(data.focus_streak)} en racha</p>
          <progress aria-label="Enfoque de hoy" max={data.daily_goal} value={Math.min(data.focus,data.daily_goal)}/>
          <Link to="/pomodoro">{reached?'✓ Meta cumplida':'Sumar minutos con Pomodoro →'}</Link>
        </article>
        {data.goals.map(goal=><article key={goal.id}>
          <div className="goal-heading"><h3>{goal.title}</h3>
            <button disabled={busy} className="archive" aria-label={'Archivar '+goal.title} onClick={()=>{
              if (confirm('¿Archivar esta meta? Los días cumplidos seguirán contando para tu racha.')) change('DELETE',goal.id)
            }}>Archivar</button>
          </div>
          <p>{goal.streak} / {goal.target} {plural(goal.target)} en racha · {Math.min(100,Math.floor(100*goal.streak/goal.target))}%</p>
          <progress aria-label={goal.title} max={goal.target} value={Math.min(goal.streak,goal.target)}/>
          <button disabled={busy} aria-pressed={goal.done} onClick={()=>change('PATCH',goal.id,{done:!goal.done})}>
            {goal.done?'✓ Hoy cumplí · Deshacer':'Marcar como cumplida hoy'}
          </button>
        </article>)}
      </div>
    </section>
  </>
}

function Shortcut({tool,title,children}) {
  return <Link to={'/'+tool} className={'shortcut '+tool}>
    <div>
      <h3>{title}</h3>
      <p>{children}</p>
      <span aria-hidden="true">→</span>
    </div>
    <ToolIllustration tool={tool}/>
  </Link>
}

export default function Home() {
  const {alarms} = useOutletContext()
  const [lists,setLists] = useState(null)
  const [error,setError] = useState(false)
  useEffect(()=>{getLists().then(setLists).catch(()=>setError(true))},[])
  const tasks = lists?.flatMap(list=>list.items.map(item=>({
    ...item, board:list.board, canFocus:isDoing(list.listTitle),
    label:list.board_title+' · '+columnLabel(list.listTitle)
  })))
  return <>
    <Goals/>
    <h2>Herramientas</h2>
    <div className="tools">
      <Shortcut tool="kanban" title="Kanban">{tasks?.length ? tasks.length+(tasks.length===1?' tarea':' tareas')+' en Kanban' : 'Organiza tus tareas'}</Shortcut>
      <Shortcut tool="pomodoro" title="Pomodoro">Inicia un bloque de enfoque</Shortcut>
      <Shortcut tool="meditation" title="Meditación">Respira a tu ritmo</Shortcut>
      <Shortcut tool="alarms" title="Alarmas">{alarms.length ? alarms.length+' en este dispositivo' : 'Programa un recordatorio'}</Shortcut>
    </div>
    {error && <p role="alert">No se pudo consultar el tablero.</p>}
    {tasks?.length>0 && <section className="panel"><h2>Tareas del tablero</h2>
      {tasks.slice(0,4).map(task=><Link className="task" key={task.id} to={task.canFocus ? '/pomodoro' : '/kanban/'+task.board}
        state={task.canFocus ? {task:task.text} : null}>
        <span><small>{task.label}</small>{task.text}</span><b>{task.canFocus ? 'Enfocar' : 'Ver tablero'} →</b></Link>)}
    </section>}
  </>
}