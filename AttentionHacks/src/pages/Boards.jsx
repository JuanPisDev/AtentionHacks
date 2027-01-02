import Skeleton from '../components/Skeleton'
import {defaultColumnLabels} from '../services/kanbanLabels'
import {useEffect, useRef, useState} from 'react'
import {Link, useNavigate} from 'react-router-dom'
import {getBoards, saveBoard} from '../services/kanbanApi'
import './Boards.css'

const icons = {
  work: ['Trabajo','kanban','M9 7V4h6v3 M3 7h18v13H3z M3 11q9 5 18 0 M12 12v3'],
  home: ['Personal','pomodoro','M2 11 12 3l10 8 M5 9v12h14V9 M10 21v-7h4v7'],
  study: ['Estudio','meditation','M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1z M12 6v14'],
  code: ['Desarrollo','alarms','M7 7l-5 5 5 5 M17 7l5 5-5 5 M14 4l-4 16'],
  art: ['Diseño','pomodoro','M4 15 16 3q2-2 5 1l-1 3L8 19l-6 2z M14 5l4 4 M4 15l4 4 M13 21h9'],
  travel: ['Viajes','alarms','M2 10l8 1 8-8q5-2 3 3l-8 8 1 8-3-1-3-6-6-3z'],
  health: ['Bienestar','kanban','M12 21 3 12C-2 5 7 0 12 7c5-7 14-2 9 5z M6 12h3l2-3 2 6 2-3h3'],
  star: ['Proyectos','meditation','M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z']
}

function SymbolIcon({icon}) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[icon][2]}/></svg>
}

export function BoardEditor({board,onClose,onSaved}) {
  const dialog = useRef(null)
  const [icon,setIcon] = useState(board?.icon || 'work')
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  useEffect(()=>{ dialog.current.showModal() },[])

  async function submit(event) {
    event.preventDefault()
    const title = new FormData(event.currentTarget).get('title').trim()
    if (!title) return setError('Escribe un nombre para el tablero.')
    setBusy(true)
    try {
      onSaved(await saveBoard(board?.id,{title,icon}))
    } catch {
      setError('No se pudo guardar el tablero. Inténtalo de nuevo.')
      setBusy(false)
    }
  }

  return <dialog className="board-editor" ref={dialog} aria-labelledby="board-heading"
    onCancel={event=>busy ? event.preventDefault() : onClose()}>
    <form onSubmit={submit}>
      <h2 id="board-heading">{board?'Editar tablero':'Nuevo tablero'}</h2>
      <label>Nombre del tablero
        <input name="title" required autoFocus maxLength={80} placeholder="Ej. Proyectos personales" defaultValue={board?.title}/>
      </label>
      <fieldset>
        <legend>Elige un icono</legend>
        <div className="board-options">{Object.entries(icons).map(([key,[label]])=>
          <button type="button" key={key} aria-pressed={icon===key} onClick={()=>setIcon(key)}>
            <SymbolIcon icon={key}/>{label}
          </button>)}</div>
      </fieldset>
      {!board && <p>El tablero incluirá las listas {defaultColumnLabels()}.</p>}
      {error && <p role="alert">{error}</p>}
      <div className="board-actions">
        <button type="button" disabled={busy} onClick={onClose}>Cancelar</button>
        <button className="create" disabled={busy}>{busy?'Guardando…':board?'Guardar cambios':'Crear tablero'}</button>
      </div>
    </form>
  </dialog>
}

export default function Boards() {
  const [boards,setBoards] = useState(null)
  const [failed,setFailed] = useState(false)
  const [creating,setCreating] = useState(false)
  const navigate = useNavigate()
  async function load() {
    setFailed(false)
    try { setBoards(await getBoards()) } catch { setFailed(true) }
  }
  useEffect(()=>{load()},[])

  return <>
    <small>Kanban</small>
    <div className="boards-heading">
      <h1>¿En qué vas a trabajar hoy?</h1>
      <button className="create" onClick={()=>setCreating(true)}>+ Nuevo tablero</button>
    </div>
    {failed ? <p role="alert">No se pudieron cargar tus tableros. <button onClick={load}>Reintentar</button></p> :
      !boards ? <Skeleton kind="boards" label="Cargando tableros"/> :
      <div className="tools boards">
        {boards.map(board=><Link key={board.id} to={'/kanban/'+board.id}
          className={'shortcut board-card '+icons[board.icon][1]}>
          <div className="board-symbol"><SymbolIcon icon={board.icon}/></div>
          <h2>{board.title}</h2>
          <div className="board-progress">
            <div className="board-counts">
              <p><strong>{board.task_count}</strong> {board.task_count===1?'tarea':'tareas'}</p>
              <p><strong>{board.completed_count}</strong> {board.completed_count===1?'realizada':'realizadas'}</p>
            </div>
            <progress aria-label="Tareas realizadas" value={board.completed_count} max={board.task_count || 1}/>
          </div>
          <span aria-hidden="true">→</span>
        </Link>)}
        {!boards.length && <button className="first-board" onClick={()=>setCreating(true)}>
          <SymbolIcon icon="work"/>
          <strong>Crea tu primer tablero</strong>
          <p>Separa el trabajo, los estudios y tus proyectos personales.</p>
        </button>}
      </div>}
    {creating && <BoardEditor onClose={()=>setCreating(false)} onSaved={board=>navigate('/kanban/'+board.id)}/>}
  </>
}