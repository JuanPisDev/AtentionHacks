import {isDoing} from '../../services/kanbanLabels'
import TitleActions from './TitleActions'
import KanbanListItem from '../KanbanComponents/KanbanListItem'
import styles from "../KanbanComponents/KanbanStyles/KanbanListStyles.module.css"
function KanbanList({
  listTitle,
  listsValues,
  drag, startDrag, dropTask, targeted, setTarget,
  listId,
  openItemModal,
  openEditList,
  openEditListItem,
  openMoveItemModal,
  deleteList,
  deleteListItem,
    }) {
  const accepts = drag && drag.listId !== listId
  return (
    <>
      <div className={styles.kanbanList} data-targeted={targeted}
        onDragOver={event=>{
          if (!accepts) return
          event.preventDefault()
          event.dataTransfer.dropEffect = 'move'
          if (!targeted) setTarget(listId)
        }}
        onDragLeave={event=>{
          if (targeted && !event.currentTarget.contains(event.relatedTarget)) setTarget(null)
        }}
        onDrop={event=>{
          if (!accepts) return
          event.preventDefault()
          dropTask(listId)
        }}>
        <div className={styles.listTitle} data-list-scroll>
        <TitleActions list title={listTitle} onEdit={()=>openEditList(listId)} onDelete={()=>{
          if (confirm(`¿Eliminar la lista «${listTitle}» y sus tareas?`)) deleteList(listId)
        }}/>
        </div>
        <div className={styles.itemsContainer} data-list-scroll>
          {listsValues.items.map((item) => (
              <KanbanListItem
                key={item.id}
                listItem={item}
                dragging={drag?.item.id===item.id}
                startDrag={startDrag}
                canFocus={isDoing(listTitle)}
                listId={listId}
                deleteListItem={deleteListItem}
                openEditListItem={openEditListItem}
                openMoveItemModal={openMoveItemModal}
              />
          ))}
          {openItemModal && <button type="button" className={styles.addTask}
            aria-label={`Nueva tarea en ${listTitle}`}
            onClick={() => openItemModal(listId)}>
            <span aria-hidden="true">+</span> Nueva tarea
          </button>}
        </div>
      </div>
    </>
  )
}
export default KanbanList
