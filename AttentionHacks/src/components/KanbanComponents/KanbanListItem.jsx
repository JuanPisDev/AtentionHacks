import {Link} from 'react-router-dom'
import TitleActions from './TitleActions'
import styles from './KanbanStyles/KanbanListItemStyles.module.css'

export default function KanbanListItem({listItem, listId, dragging, startDrag, canFocus, deleteListItem, openEditListItem, openMoveItemModal}) {
  return <div className={styles.listItem} draggable data-dragging={dragging}
    onDragStart={event=>{
      event.dataTransfer.effectAllowed = 'move'
      event.dataTransfer.setData('application/x-kanban-task',String(listItem.id))
      startDrag({listId,item:listItem})
    }}>
    <TitleActions task title={listItem.text}
      primaryAction={canFocus && (
        <Link draggable={false} to="/pomodoro" state={{task:listItem.text}}>Iniciar Pomodoro</Link>
      )}
      onEdit={() => openEditListItem(listId, listItem.id)}
      onDelete={() => {
        if (confirm('¿Eliminar esta tarea?')) deleteListItem(listId, listItem.id)
      }}>
      <button onClick={() => openMoveItemModal(listId, listItem.id)}>Mover tarea</button>
    </TitleActions>
  </div>
}
