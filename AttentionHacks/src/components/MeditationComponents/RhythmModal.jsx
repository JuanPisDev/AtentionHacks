import {useEffect, useRef, useState} from 'react'
import {useOutletContext} from 'react-router-dom'
import styles from '../PomodoroComponents/styles/PomodoroModal.module.css'
import breath from './styles/RhythmModalStyles.module.css'
import {breathAt,cycleLength,phases} from './breathing'

const defaults = {title:'',minutes:5,inhale:5,hold_in:0,exhale:5,hold_out:0}

function Session({timer,minutes,onClose,onFinish}) {
  const {record} = useOutletContext()
  const total = minutes*60000
  const [remaining,setRemaining] = useState(total)
  const [paused,setPaused] = useState(false)
  const deadline = useRef(null)
  const recorded = useRef(false)
  const finished = remaining===0

  useEffect(()=>{
    if (paused || finished) return
    deadline.current ??= Date.now()+total
    function tick() {
      const left = Math.max(0,deadline.current-Date.now())
      setRemaining(left)
      if (!left && !recorded.current) {
        recorded.current = true
        record('meditation',minutes)
        onFinish()
      }
    }
    const id = setInterval(tick,100)
    return ()=>clearInterval(id)
  },[paused,finished,total,minutes,record,onFinish])

  function togglePause() {
    if (paused) deadline.current = Date.now()+remaining
    setPaused(!paused)
  }

  const phase = breathAt(timer,(total-remaining)/1000)
  const seconds = Math.ceil(remaining/1000)
  return <section className={styles.session}>
    {finished ? <>
      <h3>¡Meditación completada!</h3>
      <p>Completaste {minutes} {minutes===1?'minuto':'minutos'} de meditación.</p>
      <button className="create" onClick={onClose}>Cerrar</button>
    </> : <>
      <h3 aria-live="polite">{paused?'En pausa':phase.label}</h3>
      <div className={breath.guide}>
        <div aria-hidden="true" style={{transform:'scale('+(0.55+phase.expansion*0.45)+')'}}/>
        <strong>{phase.left} s</strong>
      </div>
      <p role="timer">Tiempo restante · {String(Math.floor(seconds/60)).padStart(2,'0')}:{String(seconds%60).padStart(2,'0')}</p>
      <div className={styles.buttons}>
        <button onClick={()=>{if(confirm('¿Salir sin registrar esta meditación?')) onClose()}}>Salir</button>
        <button className="create" onClick={togglePause}>{paused?'Reanudar':'Pausar'}</button>
      </div>
    </>}
  </section>
}

export default function RhythmModal({timer=defaults,mode,onClose,save}) {
  const dialog = useRef(null)
  const [complete,setComplete] = useState(false)
  const [minutes,setMinutes] = useState(null)
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  useEffect(()=>{dialog.current.showModal()},[])

  async function submit(event) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget))
    if (mode==='start') return setMinutes(Number(values.minutes))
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
      if (minutes && !complete && !confirm('¿Salir sin registrar esta meditación?')) return
      onClose()
    }}>
    <h2 id="rhythm-title">{title}</h2>
    {minutes ? <Session timer={timer} minutes={minutes} onClose={onClose} onFinish={()=>setComplete(true)}/> :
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
          </> : <p>{phases.filter(([key])=>timer[key]).map(([key,label])=>label+' '+timer[key]+' s').join(' · ')}. Cada ciclo dura {cycleLength(timer)} segundos.</p>}
          <label>Duración (minutos)<input name="minutes" type="number" required min="1" max="1440" defaultValue={timer.minutes}/></label>
        </>}
        {error && <p role="alert">{error}</p>}
        <div className={styles.buttons}>
          <button type="button" onClick={onClose} disabled={busy}>Cancelar</button>
          <button type="submit" disabled={busy} className={mode==='delete'?styles.danger:'create'}>
            {busy?'Guardando…':mode==='start'?'Iniciar':mode==='delete'?'Eliminar':'Guardar'}
          </button>
        </div>
      </form>}
  </dialog>
}
