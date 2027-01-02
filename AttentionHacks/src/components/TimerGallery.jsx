import Skeleton from './Skeleton'
import {useOutletContext} from 'react-router-dom'
import {useEffect, useState} from 'react'
import {request} from '../services/api'
import styles from './PomodoroComponents/styles/PomodoroStyles.module.css'

export default function TimerGallery({kind,endpoint, noun, createLabel, Card, Modal, task}) {
  const {sessions,expandSession,startSession} = useOutletContext()
  const active = sessions.find(session=>session.kind===kind)
  const [timers,setTimers] = useState(null)
  const [dialog,setDialog] = useState(null)
  const [error,setError] = useState(false)

  function open(mode,timer) {
    if (mode==='start' && active) {
      expandSession(kind)
      return
    }
    setDialog({mode,timer})
  }

  function start(options) {
    startSession({kind,timer:dialog?.timer,task,...options})
    setDialog(null)
  }

  async function load() {
    setError(false)
    try {
      setTimers(await request(endpoint))
    } catch {
      setError(true)
    }
  }
  useEffect(()=>{load()},[endpoint])

  async function save(values) {
    const id = dialog?.timer?.id
    const removing = dialog?.mode === 'delete'
    const saved = await request(id ? endpoint+id+'/' : endpoint, {
      method: removing ? 'DELETE' : id ? 'PUT' : 'POST',
      body: removing ? undefined : JSON.stringify(values)
    })
    setTimers(previous=>{
      if (removing) return previous.filter(t=>t.id!==id)
      if (!id) return [...previous,saved]
      return previous.map(t=>t.id===id ? saved : t)
    })
    setDialog(null)
  }

  return <>
    {active && <button className={styles.resume} onClick={()=>expandSession(kind)}>
      Abrir sesión · {active.timer.title} ↗
    </button>}
    {error ? <p role="alert">No se pudieron cargar {noun}. <button onClick={load}>Reintentar</button></p> :
      !timers ? <Skeleton kind="timers" label={'Cargando '+noun}/> :
      <div className={styles.gallery}>
        <button className={styles.add} onClick={()=>setDialog({mode:'edit'})}>
          <span aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M4 12h16M12 4v16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
            </svg>
          </span>
          {createLabel}
        </button>
        {timers.map(timer=><Card key={timer.id} timer={timer}
          open={mode=>open(mode,timer)}/>)}
      </div>}
    {dialog && <Modal {...dialog} task={task} start={start} save={save} onClose={()=>setDialog(null)}/>}
  </>
}
