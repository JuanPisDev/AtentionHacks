import {useEffect, useRef, useState} from 'react'
import styles from './KanbanStyles/KanbanModalStyles.module.css'

const titles = {createItem:'Nueva tarea',editItem:'Editar tarea',moveItem:'Mover tarea',
  createList:'Nueva lista',editList:'Editar lista'}

export default function KanbanListModal({editor,lists,save,onClose}) {
  const dialog = useRef(null)
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const moving = editor.mode === 'moveItem'
  const destinations = lists.filter(list => list.id !== editor.listId)
  useEffect(() => { dialog.current.showModal() }, [])

  async function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const value = form.get('value').trim()
    if (!value) return setError('Completa el campo para continuar.')
    setBusy(true)
    try {
      const message = await save(value)
      if (message) setError(message)
    } catch {
      setError('No se pudo guardar. Revisa la conexión y vuelve a intentarlo.')
    } finally {
      setBusy(false)
    }
  }

  return <dialog ref={dialog} className={styles.dialog} aria-labelledby="title"
    onCancel={event => busy ? event.preventDefault() : onClose()}>
    <form onSubmit={submit}>
      <label id="title" htmlFor="value">{titles[editor.mode]}</label>
      {moving ? <select id="value" name="value" required>
        <option value="">{destinations.length ? 'Selecciona el destino' : 'Crea otra lista primero'}</option>
        {destinations.map(l => <option key={l.id} value={l.id}>{l.listTitle}</option>)}
      </select> : <input id="value" required name="value" defaultValue={editor.value}
        maxLength={editor.mode.endsWith('List') ? 100 : 255}/>}
      {error && <p role="alert">{error}</p>}
      <button type="submit" disabled={busy || (moving && !destinations.length)}>{busy ? 'Guardando…' : 'Guardar'}</button>
      <button type="button" disabled={busy} onClick={onClose}>Cancelar</button>
    </form>
  </dialog>
}