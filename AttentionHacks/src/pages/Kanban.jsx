import Skeleton from '../components/Skeleton'
import {columnLabel, defaultColumns, defaultColumnLabels} from '../services/kanbanLabels'
import TitleActions from '../components/KanbanComponents/TitleActions'
import {useNavigate, useParams} from 'react-router-dom'
import {BoardEditor} from './Boards'
import {useEffect, useState} from 'react'
import KanbanList from '../components/KanbanComponents/KanbanList'
import KanbanListModal from '../components/KanbanComponents/KanbanListModal'
import styles from '../components/KanbanComponents/KanbanStyles/KanbanStyles.module.css'
import * as board from '../services/kanbanApi'

function enableBoardScroll(container) {
  function onWheel(event) {
    const {deltaMode, deltaY, deltaX} = event
    if (!event.cancelable || event.ctrlKey || event.metaKey || event.shiftKey ||
        !deltaY || Math.abs(deltaX) >= Math.abs(deltaY)) return

    // Let a tall list scroll vertically until it reaches the requested edge.
    const list = event.target.closest('[data-list-scroll]')
    if (list && (deltaY < 0 ? list.scrollTop > 0 :
      list.scrollTop + list.clientHeight < list.scrollHeight - 1)) return

    const unit = deltaMode === 1 ? 16 : deltaMode === 2 ? container.clientWidth : 1
    const before = container.scrollLeft
    container.scrollLeft += deltaY * unit
    if (container.scrollLeft !== before) event.preventDefault()
  }

  container.addEventListener('wheel', onWheel, {passive:false})
  return () => container.removeEventListener('wheel', onWheel)
}

export default function Kanban() {
  const {boardId} = useParams()
  return <BoardPage key={boardId} boardId={boardId}/>
}

function BoardPage({boardId}) {
  const navigate = useNavigate()
  const [current,setCurrent] = useState(null)
  const [editing,setEditing] = useState(false)
  const lists = (current?.lists || []).map(list => ({
    ...list, listTitle:columnLabel(list.listTitle)
  }))
  const [loading,setLoading] = useState(true)
  const [error,setError] = useState('')
  const [editor,setEditor] = useState(null)

  const [drag,setDrag] = useState(null)
  const [target,setTarget] = useState(null)
  const [moving,setMoving] = useState(false)
  const [moveError,setMoveError] = useState('')

  function endDrag() {
    setDrag(null)
    setTarget(null)
  }

  async function dropTask(destination) {
    endDrag()
    if (!drag || moving || drag.listId === destination) return
    const {item,listId} = drag
    setMoving(true)
    setMoveError('')
    // Keep the board mounted so horizontal and vertical scroll positions survive.
    setCurrent({...current,lists:current.lists.map(list=>{
      if (list.id === listId) return {...list,items:list.items.filter(task=>task.id!==item.id)}
      if (list.id === destination) {
        const items = [...list.items,{...item,kanban_list:destination}]
        return {...list,items:items.sort((a,b)=>a.id-b.id)}
      }
      return list
    })})
    try {
      await board.updateItem(item.id,{kanban_list:destination})
    } catch {
      setCurrent(current)
      setMoveError('No se pudo mover la tarea. Vuelve a intentarlo.')
    } finally {
      setMoving(false)
    }
  }

  async function load() {
    setMoveError('')
    setLoading(true)
    setError('')
    try {
      if (!/^[1-9][0-9]*$/.test(boardId)) throw Error()
      setCurrent(await board.getBoard(boardId))
    } catch {
      setError('No se pudo actualizar el tablero. Revisa la conexión.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  async function save(value) {
    const {mode,listId,itemId} = editor
    if (mode === 'createList' || mode === 'editList') {
      if (lists.some(l => l.id !== listId && l.listTitle.toLowerCase() === columnLabel(value).toLowerCase())) {
        return 'Ya existe una lista con ese nombre.'
      }
      if (mode === 'createList') await board.createList(value,boardId)
      else await board.updateList(listId,value)
    } else if (mode === 'createItem') await board.createItem(listId,value)
    else if (mode === 'editItem') await board.updateItem(itemId,{text:value})
    else await board.updateItem(itemId,{kanban_list:value})
    setEditor(null)
    await load()
  }

  async function deleteCurrent() {
    if (!window.confirm(`¿Eliminar el tablero «${current.title}» con todas sus listas y tareas? Esta acción no se puede deshacer.`)) return
    setLoading(true)
    try {
      await board.deleteBoard(boardId)
      navigate('/kanban',{replace:true})
    } catch {
      setError('No se pudo eliminar el tablero.')
      setLoading(false)
    }
  }

  async function remove(request) {
    setLoading(true)
    try {
      await request()
      await load()
    } catch {
      setError('No se pudo eliminar. Actualiza el tablero.')
      setLoading(false)
    }
  }

  async function initialize() {
    setLoading(true)
    try {
      for (const title of defaultColumns) {
        await board.createList(title,boardId)
      }
      await load()
    } catch {
      setError('No se completó la creación. Actualiza para revisar las listas guardadas.')
      setLoading(false)
    }
  }

  return <>

    {editing && <BoardEditor board={current} onClose={()=>setEditing(false)} onSaved={updated=>{
      setCurrent({...current,...updated})
      setEditing(false)
    }}/>}
    {error ? <p role="alert">{error} <button onClick={load}>Actualizar</button></p> :
      loading ? <Skeleton kind="board" label="Cargando listas del tablero"/> :
      <>
        {moveError && <p role="alert">{moveError} <button onClick={load}>Actualizar</button></p>}
        <div inert={moving} aria-busy={moving} onDragEnd={endDrag}>
        <header className={styles.heading}>
          <TitleActions title={current.title} onEdit={()=>setEditing(true)} onDelete={deleteCurrent}>
            <button onClick={()=>setEditor({mode:'createList'})}>Nueva lista</button>
          </TitleActions>
        </header>
        {!lists.length && <section className="panel" style={{marginTop:20}}>
          <h2>Organiza tu primera tarea</h2>
          <p>Crea tus propias listas o empieza con {defaultColumnLabels()}.</p>
          <button onClick={()=>setEditor({mode:'createList'})}>Nueva lista</button>
          <button onClick={initialize}>Crear tres listas</button>
        </section>}
        <div className={styles.kanbanContainer} ref={enableBoardScroll}>
          <div className={styles.kanbanBoard}>
            {lists.map((list,index) => <KanbanList key={list.id} listId={list.id}
              drag={drag} startDrag={setDrag} dropTask={dropTask}
              targeted={target===list.id} setTarget={setTarget}
              listTitle={list.listTitle} listsValues={list}
              deleteList={id => remove(() => board.deleteListRequest(id))}
              deleteListItem={(_,id) => remove(() => board.deleteItemRequest(id))}
              openEditList={listId => setEditor({mode:'editList',listId,value:list.listTitle})}
              openItemModal={index === 0 ? listId => setEditor({mode:'createItem',listId}) : undefined}
              openMoveItemModal={(listId,itemId) => setEditor({mode:'moveItem',listId,itemId})}
              openEditListItem={(listId,itemId) => setEditor({mode:'editItem',listId,itemId,
                value:list.items.find(item => item.id === itemId).text})}
            />)}
          </div>
        </div>
        </div>
      </>}
    {editor && <KanbanListModal editor={editor} lists={lists} save={save} onClose={() => setEditor(null)}/>}
  </>
}
