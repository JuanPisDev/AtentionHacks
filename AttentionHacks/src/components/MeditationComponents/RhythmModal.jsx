import guide from './styles/RhythmModalStyles.module.css'
import {useEffect, useRef, useState} from 'react'
import styles from '../PomodoroComponents/styles/PomodoroModal.module.css'
import {cycleLength,phases} from './breathing'

const defaults = {title:'',minutes:5,inhale:5,hold_in:0,exhale:5,hold_out:0}

export default function RhythmModal({timer=defaults,mode,start,onClose,save}) {
  const dialog = useRef(null)
  const [duration,setDuration] = useState(String(timer.minutes))
  function adjust(step) {
    setDuration(value=>String(Math.max(1,Math.min(1440,Math.round(Number(value))+step))))
  }
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  useEffect(()=>{dialog.current.showModal()},[])

  async function submit(event) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget))
    if (mode==='start') return start({minutes:Number(values.minutes)})
    if (mode==='edit') {
      values.title = values.title.trim()
      if (!values.title) return setError('Escribe un título.')
    }
    setBusy(true)
    try {
      await save(values)
    } catch {
      setError('No se pudo guardar el cambio. Revisa la conexión e inténtalo de nuevo.')
      setBusy(false)
    }
  }

  const title = mode==='delete' ? '¿Eliminar esta meditación?' : mode==='edit' ?
    (timer.id?'Editar meditación':'Nueva meditación') : timer.title
  return <dialog className={styles.modal} ref={dialog} aria-labelledby="rhythm-title"
    onCancel={event=>{
      event.preventDefault()
      if (busy) return
      onClose()
    }}>
    <small>Meditación</small>
    <h2 id="rhythm-title">{title}</h2>
      <form onSubmit={submit}>
        {mode==='delete' ? <p>Se eliminará «{timer.title}». Conservarás tus estadísticas de meditación.</p> : <>
          {mode==='edit' ? <>
            <label>Título<input name="title" autoFocus required maxLength={80} defaultValue={timer.title} placeholder="Ej. Pausa de la mañana"/></label>
            <div className={styles.fields}>
              {phases.map(([key,label])=><label key={key}>{label} (s)
                <input name={key} type="number" min={key.startsWith('hold')?0:1} max="60" defaultValue={timer[key]} required/>
              </label>)}
            </div>
            <p>Usa 0 en «Mantén» o «Pausa» para omitir esa fase.</p>
          </> : <>
            <div className={styles.stats}>
              {phases.filter(([key])=>timer[key]).map(([key,label])=>
                <span key={key}><b>{timer[key]} s</b>{label}</span>)}
            </div>
            <p>Cada ciclo dura {cycleLength(timer)} segundos.</p>
          </>}
          <div>
            <label htmlFor="meditation-minutes">Duración (minutos)</label>
            <div className={guide.stepper}>
              <button type="button" aria-label="Restar un minuto" disabled={Number(duration)<=1} onClick={()=>adjust(-1)}>−</button>
              <input id="meditation-minutes" name="minutes" type="number" inputMode="numeric"
                required min="1" max="1440" value={duration} onChange={e=>setDuration(e.target.value)}/>
              <button type="button" aria-label="Sumar un minuto" disabled={Number(duration)>=1440} onClick={()=>adjust(1)}>+</button>
            </div>
          </div>
        </>}
        {error && <p role="alert">{error}</p>}
        <div className={styles.buttons}>
          <button type="button" onClick={onClose} disabled={busy}>Cancelar</button>
          <button type="submit" disabled={busy} className={mode==='delete'?styles.danger:'create'}>
            {busy?'Guardando…':mode==='start'?'Iniciar':mode==='delete'?'Eliminar':'Guardar'}
          </button>
        </div>
      </form>
  </dialog>
}
