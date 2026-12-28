import {Link, useOutletContext} from 'react-router-dom'
import {useEffect, useState} from 'react'
import {getLists} from '../services/kanbanApi'

export default function Home() {
  const {alarms} = useOutletContext()
  const [lists, setLists] = useState(null)
  const [error, setError] = useState(false)
  useEffect(() => {
    getLists().then(setLists).catch(() => setError(true))
  }, [])
  const tasks = lists?.flatMap(list => list.items.map(item => ({...item, label:list.listTitle})))
  return <>
    <p className="date">{new Date().toLocaleDateString('es-CO',{weekday:'long',day:'numeric',month:'long'})}</p>
    <h1>Tu espacio de enfoque</h1>
    <section className="hero">
      <div><small>POMODORO</small><h2>Una tarea a la vez</h2>
      <p>Elige un intervalo de trabajo y reserva tiempo para descansar.</p>
      <Link to="/pomodoro">Configurar sesión →</Link></div>
      <div className="dial" aria-hidden="true">25:00</div>
    </section>
    <div className="dashboard">
      <section className="panel"><Link to="/kanban">Tablero Kanban ↗</Link>
      {error ? <p role="alert">No se pudo consultar el tablero. Ábrelo para reintentar.</p> :
        !tasks ? <p>Cargando tareas…</p> : !tasks.length ? <p>Abre el tablero para crear tu primera tarea.</p> :
        tasks.slice(0,4).map(task => <Link className="task" key={task.id} to="/pomodoro" state={{task:task.text}}>
          <span><small>{task.label}</small>{task.text}</span> <b>Enfocar →</b></Link>)}</section>
      <div className="shortcuts">
        <Link className="panel" to="/alarms">Alarmas ↗<p>{alarms.length ? alarms.length + ' guardadas en este dispositivo' : 'Programa tu primer recordatorio.'}</p></Link>
        <Link className="panel" to="/meditation">Meditación ↗<p>Haz una pausa con respiración guiada.</p></Link>
      </div>
    </div>
  </>
}