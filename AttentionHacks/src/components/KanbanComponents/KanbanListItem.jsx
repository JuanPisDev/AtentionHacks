import {Link} from "react-router-dom"
import styles from "../KanbanComponents/KanbanStyles/KanbanListItemStyles.module.css"

function KanbanListItem({listItem, listId, deleteListItem, openEditListItem, openMoveItemModal}) {
  return (
    <>
      <div className={styles.listItem}>
        <button title="Mover tarea"
          type="button"
          className={styles.lisItemText}
          onClick={() => openMoveItemModal(listId, listItem.id)}
        
        >
          
          {listItem.text}
        
        </button>
        <Link to="/pomodoro" state={{task:listItem.text}}>Enfocar</Link>
        <div className={styles.editButtons}>
        <button 
          aria-label="Editar tarea" onClick={() => openEditListItem(listId, listItem.id)}
        >
          ✏️
        </button>
        <button
          aria-label="Eliminar tarea" onClick={() => confirm("¿Eliminar esta tarea?") && deleteListItem(listId, listItem.id)}
        >
          🗑
        </button>
        </div>
      </div>
    </>
  )
}

export default KanbanListItem