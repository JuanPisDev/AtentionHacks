import {useEffect,useId,useRef} from 'react'
import {createPortal} from 'react-dom'
import './Goals.css'

export default function ConfirmDialog({title,children,confirmLabel,onConfirm,onCancel,busy,error,danger}) {
  const ref=useRef(null)
  const description=useId()
  useEffect(()=>{
    const dialog=ref.current
    dialog.showModal()
    return ()=>dialog.close()
  },[])
  return createPortal(
    <dialog ref={ref} className="goal-dialog decision" aria-label={title} aria-describedby={description}
      onCancel={event=>{
        event.preventDefault()
        event.stopPropagation()
        if(!busy) onCancel()
      }}>
      <h2>{title}</h2>
      <p id={description}>{children}</p>
      {error && <p role="alert">{error}</p>}
      <div>
        <button disabled={busy} onClick={onCancel}>Cancelar</button>
        <button disabled={busy} className={danger?'danger':''} onClick={onConfirm}>
          {busy?'Guardando…':confirmLabel}
        </button>
      </div>
    </dialog>,document.body)
}
