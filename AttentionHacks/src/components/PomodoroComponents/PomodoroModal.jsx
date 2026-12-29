import {useEffect, useRef, useState} from 'react'
import {duration} from './schedule'
import styles from './styles/PomodoroModal.module.css'

const labels = {work:'Enfoque', short_break:'Descanso corto', long_break:'Descanso largo', finished:'¡Pomodoro completado!'}
const defaults = {title:'',work:25,short_break:5,long_break:15,interval:4}

export default function PomodoroModal({mode,timer,task,start,save,onClose}) {
  const dialog = useRef(null)
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [count,setCount] = useState(String((timer?.interval || 4)+1))
  const preset = timer || defaults
  useEffect(()=>{dialog.current.showModal()},[])

  function close() {
    if (!busy) onClose()
  }

  async function submit(event) {
    event.preventDefault()
    if (mode==='start') return start({count:Number(count)})
    const values = Object.fromEntries(new FormData(event.currentTarget))
    if (mode==='edit') {
      values.title = values.title.trim()
      if (!values.title) return setError('Escribe un título.')
      if (+values.long_break <= +values.short_break) return setError('El descanso largo debe durar más que el corto.')
    }
    setBusy(true)
    try {
      await save(values)
    } catch {
      setError('No se pudo guardar el cambio. Revisa tu conexión e inténtalo de nuevo.')
      setBusy(false)
    }
  }

  const validCount = Number.isInteger(+count) && +count>=1 && +count<=1000
  const longCount = validCount && timer ? Math.floor((+count-1)/timer.interval) : 0
  const title = mode==='delete' ? '¿Eliminar este Pomodoro?' : mode==='edit' ?
    (timer?'Editar Pomodoro':'Nuevo Pomodoro') : timer.title

  return <dialog className={styles.modal} ref={dialog} aria-labelledby="timer-title"
    onCancel={event=>{event.preventDefault();close()}}>
    <small>Pomodoro</small>
    <h2 id="timer-title">{title}</h2>
    {mode==='start' && task && <p>{task}</p>}
    <form onSubmit={submit}>
      {mode==='edit' ? <>
        <label>Título<input name="title" required autoFocus maxLength={80} defaultValue={preset.title} placeholder="Ej. Lectura de la mañana"/></label>
        <div className={styles.fields}>
          {Object.entries(labels).filter(([key])=>key!=='finished').map(([key,label])=>
            <label key={key}>{label} (min)
              <input type="number" min={key==='long_break'?2:1} max={key==='short_break'?1439:1440}
                name={key} defaultValue={preset[key]} required/>
            </label>)}
          <label>Frecuencia (bloques)
            <input type="number" name="interval" min="1" max="999" defaultValue={preset.interval} required/>
          </label>
        </div>
        <p>La frecuencia indica cada cuántos bloques el descanso largo sustituye al corto. El último bloque termina sin pausa.</p>
      </> : mode==='delete' ?
        <p>Se eliminará «{timer.title}». Conservarás tus estadísticas de enfoque.</p> :
        <>
          <div className={styles.stats}>
            <span><b>{timer.work} min</b>Enfoque</span>
            <span><b>{timer.short_break} min</b>Pausa corta</span>
            <span><b>{timer.long_break} min</b>Pausa larga</span>
          </div>
          <p>Descanso largo cada {timer.interval} {timer.interval===1?'bloque':'bloques'}.</p>
          <label>Bloques de trabajo<input type="number" min="1" max="1000" required value={count} onChange={e=>setCount(e.target.value)}/></label>
          {validCount && <p>Total de {duration(timer,+count)} min · {longCount} {longCount===1?'descanso largo':'descansos largos'}</p>}
        </>}
      {error && <p role="alert">{error}</p>}
      <div className={styles.buttons}>
        <button type="button" disabled={busy} onClick={close}>Cancelar</button>
        <button type="submit" disabled={busy} className={mode==='delete'?styles.danger:'create'}>
          {busy?'Guardando…':mode==='delete'?'Eliminar':mode==='start'?'Iniciar':'Guardar'}
        </button>
      </div>
    </form>
  </dialog>
}
