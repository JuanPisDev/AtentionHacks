import {useEffect, useId, useRef, useState} from 'react'
import styles from './KanbanStyles/KanbanStyles.module.css'

export default function TitleActions({title, onEdit, onDelete, primaryAction, children, list=false, task=false}) {
  const Heading = task ? 'h3' : list ? 'h2' : 'h1'
  const [open,setOpen] = useState(false)
  const container = useRef(null)
  const trigger = useRef(null)
  const id = useId()

  useEffect(()=>{
    if (!open) return
    function outside(event) {
      if (!container.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown',outside)
    return ()=>document.removeEventListener('pointerdown',outside)
  },[open])

  function close() {
    setOpen(false)
    trigger.current.focus()
  }

  return <div ref={container} className={task ? styles.taskActions : list ? styles.listActions : styles.boardActions}
    onBlur={event=>{if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)}}
    onKeyDown={event=>{if (event.key==='Escape' && open) close()}}>
    <Heading>
      <button ref={trigger} className={styles.trigger} aria-expanded={open} aria-controls={id}
        title={task?'Opciones de la tarea':list?'Opciones de la lista':'Opciones del tablero'} onClick={()=>setOpen(!open)}>
        {title}
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18">
          <path d="m4 7 5 5 5-5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round"/>
        </svg>
      </button>
    </Heading>
    <div className={styles.actions} id={id} hidden={!open} onClick={close}>
      {primaryAction}
      <button onClick={onEdit}>Editar</button>
      {children}
      <button className={styles.danger} onClick={onDelete}>Eliminar</button>
    </div>
  </div>
}
