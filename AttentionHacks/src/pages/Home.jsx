import Skeleton from '../components/Skeleton'
import {nextAlarm} from '../services/alarmClock'
import {GoalEditor,GoalCard} from '../components/GoalEditor'
import {Calendar} from '../components/GoalHistory'
import {columnLabel, isDoing} from '../services/kanbanLabels'
import ToolIllustration from '../components/ToolIllustrations'
import {Link, useOutletContext} from 'react-router-dom'
import {useEffect, useState} from 'react'
import {getLists} from '../services/kanbanApi'
import './Home.css'

const plural = n => n === 1 ? 'día' : 'días'

function Goals({lists,collection=false}) {
  const {goalData:data,goalBusy:busy,goalError:error,reloadGoals}=useOutletContext()
  const [editing,setEditing]=useState(false)
  const [calendar,show]=useState(false)
  const warning = error && <p role="alert">{error} <button onClick={reloadGoals}>Actualizar</button></p>
  if (!data) return warning || <Skeleton kind={collection?'goals':'home'} label="Cargando metas y racha"/>
  const recent=[...data.goals].reverse()
  const reached = data.focus>=data.daily_goal
  return <>
    {!collection && <section className="streak">
      <button className="open-history" aria-label="Ver calendario de rachas" onClick={()=>show(true)}/>
      <div>
        <small>Racha actual · Ver calendario ↗</small>
        <h1>{data.streak} {plural(data.streak)} en racha</h1>
        <p>{data.week.at(-1).done ? (data.streak===1?'¡Felicidades! Hoy empezaste tu racha. Mañana puedes sumar otro día.':
          '¡Felicidades por tus '+data.streak+' días seguidos! Ya cumpliste tu meta de hoy.') :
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
    </section>}
    {calendar && <Calendar data={data} close={()=>show(false)}/>}
    <section className="goals">
      <div className="goal-heading">{collection?<h1>Mis metas</h1>:<h2>Mis metas</h2>}<Link className="trophy-link" to="/perfil#logros">Logros ↗</Link>
        <button className="create" aria-expanded={editing} disabled={busy} onClick={()=>setEditing(!editing)}>
          {editing?'Cancelar':'+ Nueva meta'}
        </button>
      </div>
      {warning}
      {editing && <GoalEditor lists={lists} close={()=>setEditing(false)}/>}
      <div className="goal-grid">
        <article>
          <h3>Enfoque diario</h3>
          <p>{data.focus} / {data.daily_goal} min · {data.focus_streak} {plural(data.focus_streak)} en racha</p>
          <progress aria-label="Enfoque de hoy" max={data.daily_goal} value={Math.min(data.focus,data.daily_goal)}/>
          <Link to="/pomodoro">{reached?'✓ Meta cumplida':'Sumar minutos con Pomodoro →'}</Link>
        </article>
        {(collection?recent:recent.slice(0,2)).map(goal=><GoalCard key={goal.id} goal={goal}/>)}
      </div>
      {!collection && <Link className="all-goals" to="/metas">Ver todas mis metas ({recent.length+1}) →</Link>}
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

export default function Home({collection=false}) {
  const {reminders,now} = useOutletContext()
  const alarmCount=reminders.filter(a=>nextAlarm(a,now) && !(a.resumeAt>now)).length
  const [lists,setLists] = useState(null)
  const [error,setError] = useState(false)
  useEffect(()=>{getLists().then(setLists).catch(()=>setError(true))},[])
  if(collection) return <Goals lists={lists} collection/>
  const tasks = lists?.flatMap(list=>list.items.map(item=>({
    ...item, board:list.board, canFocus:isDoing(list.listTitle),
    label:list.board_title+' · '+columnLabel(list.listTitle)
  })))
  return <>
    <Goals lists={lists}/>
    <h2>Herramientas</h2>
    <div className="tools">
      <Shortcut tool="calendario" title="Calendario">Organiza tu día y tu semana</Shortcut>
      <Shortcut tool="kanban" title="Kanban">Organiza tus tareas</Shortcut>
      <Shortcut tool="pomodoro" title="Pomodoro">Inicia un bloque de enfoque</Shortcut>
      <Shortcut tool="meditation" title="Meditación">Respira a tu ritmo</Shortcut>
      <Shortcut tool="alarms" title="Alarmas">{alarmCount ? alarmCount+(alarmCount===1?' recordatorio':' recordatorios') : 'Programa un recordatorio'}</Shortcut>
    </div>
    {error && <p role="alert">No se pudo consultar el tablero.</p>}
    {!error && !lists && <Skeleton kind="tasks" label="Cargando tareas"/>}
    {tasks?.length>0 && <section className="panel"><h2>Tareas del tablero</h2>
      {tasks.slice(0,4).map(task=><Link className="task" key={task.id} to={task.canFocus ? '/pomodoro' : '/kanban/'+task.board}
        state={task.canFocus ? {task:task.text} : null}>
        <span><small>{task.label}</small>{task.text}</span><b>{task.canFocus ? 'Enfocar' : 'Ver tablero'} →</b></Link>)}
    </section>}
  </>
}
