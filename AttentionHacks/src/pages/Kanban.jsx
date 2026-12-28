import {useEffect, useState} from 'react'
import KanbanList from '../components/KanbanComponents/KanbanList'
import KanbanListModal from '../components/KanbanComponents/KanbanListModal'
import styles from '../components/KanbanComponents/KanbanStyles/KanbanStyles.module.css'
import * as board from '../services/kanbanApi'

export default function Kanban() {
  const [lists,setLists] = useState([])
  const [loading,setLoading] = useState(true)
  const [error,setError] = useState('')
  const [editor,setEditor] = useState(null)

  async function load() {
    setLoading(true)
    setError('')
    try {
      setLists(await board.getLists())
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
      if (lists.some(l => l.id !== listId && l.listTitle.toLowerCase() === value.toLowerCase())) {
        return 'Ya existe una lista con ese nombre.'
      }
      if (mode === 'createList') await board.createList(value)
      else await board.updateList(listId,value)
    } else if (mode === 'createItem') await board.createItem(listId,value)
    else if (mode === 'editItem') await board.updateItem(itemId,{text:value})
    else await board.updateItem(itemId,{kanban_list:value})
    setEditor(null)
    await load()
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

  async function initialize(importLocal) {
    setLoading(true)
    try {
      const data = importLocal ? JSON.parse(localStorage.getItem('myKanban')) :
        ['Pendiente','En curso','Hecho'].map(listTitle => ({listTitle,items:[]}))
      for (const list of data) {
        if (!list.listTitle?.trim()) continue
        const created = await board.createList(list.listTitle.trim())
        for (const task of list.items || []) {
          if (task.text?.trim()) await board.createItem(created.id,task.text.trim())
        }
      }
      await load()
    } catch {
      setError('No se completó la creación. Actualiza para revisar las listas guardadas.')
      setLoading(false)
    }
  }

  return <>
    <h1>Tablero Kanban</h1>
    {error ? <p role="alert">{error} <button onClick={load}>Actualizar</button></p> :
      loading ? <p role="status">Actualizando tablero…</p> :
      <>
        <button className="create" onClick={() => setEditor({mode:'createList'})}>+ Nueva lista</button>
        {!lists.length && <section className="panel" style={{marginTop:20}}>
          <h2>Organiza tu primera tarea</h2>
          <p>Crea tus propias listas o empieza con Pendiente, En curso y Hecho.</p>
          <button onClick={() => initialize(false)}>Crear tres listas</button>
          {localStorage.getItem('myKanban') && <button onClick={() => {
            if (confirm('¿Copiar las tareas antiguas de este dispositivo a tu cuenta?')) initialize(true)
          }}>Importar tablero local</button>}
        </section>}
        <div className={styles.kanbanContainer}>
          <div className={styles.kanbanBoard}>
            {lists.map(list => <KanbanList key={list.id} listId={list.id}
              listTitle={list.listTitle} listsValues={list}
              deleteList={id => remove(() => board.deleteListRequest(id))}
              deleteListItem={(_,id) => remove(() => board.deleteItemRequest(id))}
              openEditList={listId => setEditor({mode:'editList',listId,value:list.listTitle})}
              openItemModal={listId => setEditor({mode:'createItem',listId})}
              openMoveItemModal={(listId,itemId) => setEditor({mode:'moveItem',listId,itemId})}
              openEditListItem={(listId,itemId) => setEditor({mode:'editItem',listId,itemId,
                value:list.items.find(item => item.id === itemId).text})}
            />)}
          </div>
        </div>
      </>}
    {editor && <KanbanListModal editor={editor} lists={lists} save={save} onClose={() => setEditor(null)}/>}
  </>
}