import {useEffect, useState} from 'react'
import {request} from '../services/api'
import styles from './PomodoroComponents/styles/PomodoroStyles.module.css'

export default function TimerGallery({endpoint, noun, createLabel, Card, Modal, task}) {
  const [timers,setTimers] = useState(null)
  const [dialog,setDialog] = useState(null)
  const [error,setError] = useState(false)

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
    {error ? <p role="alert">No se pudieron cargar {noun}. <button onClick={load}>Reintentar</button></p> :
      !timers ? <p role="status">Cargando {noun}…</p> :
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
          open={mode=>setDialog({mode,timer})}/>)}
      </div>}
    {dialog && <Modal {...dialog} task={task} save={save} onClose={()=>setDialog(null)}/>}
  </>
}
