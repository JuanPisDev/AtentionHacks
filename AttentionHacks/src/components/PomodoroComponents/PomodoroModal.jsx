import {useEffect, useRef, useState} from 'react'
import {useOutletContext} from 'react-router-dom'
import {duration,nextPhase} from './schedule'
import styles from './styles/PomodoroModal.module.css'

const labels = {work:'Enfoque', short_break:'Descanso corto', long_break:'Descanso largo', finished:'¡Pomodoro completado!'}
const defaults = {title:'',work:25,short_break:5,long_break:15,interval:4}

export default function PomodoroModal({mode,timer,task,save,onClose}) {
  const dialog = useRef(null)
  const {record} = useOutletContext()
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [count,setCount] = useState(String((timer?.interval || 4)+1))
  const [phase,setPhase] = useState(null)
  const [block,setBlock] = useState(1)
  const [remaining,setRemaining] = useState(0)
  const [paused,setPaused] = useState(false)
  const deadline = useRef(0)
  const running = phase && phase !== 'finished'
  const preset = timer || defaults

  useEffect(()=>{dialog.current.showModal()},[])

  function begin(next) {
    setPhase(next)
    if (next === 'finished') return
    const seconds = timer[next] * 60
    deadline.current = Date.now() + seconds*1000
    setRemaining(seconds)
  }

  useEffect(()=>{
    if (!running || paused) return
    const tick = setInterval(()=>{
      const seconds = Math.max(0,Math.ceil((deadline.current-Date.now())/1000))
      setRemaining(seconds)
      if (seconds) return
      clearInterval(tick)
      if (phase==='work') {
        record('focus',timer.work)
        begin(nextPhase(timer,block,Number(count)))
      } else {
        setBlock(n=>n+1)
        begin('work')
      }
    },250)
    return ()=>clearInterval(tick)
  },[phase,block,paused,running,count,timer,record])

  function close() {
    if (!busy && (!running || confirm('¿Salir del Pomodoro? El bloque en curso no se registrará.'))) onClose()
  }

  async function submit(event) {
    event.preventDefault()
    if (mode==='start') return begin('work')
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
    <h2 id="timer-title">{title}</h2>
    {mode==='start' && task && <p>{task}</p>}
    {phase ? <section className={styles.session}>
      <h3 aria-live="polite">{labels[phase]}</h3>
      {running ? <>
        <p>Bloque {block} de {count}</p>
        <div role="timer" className={styles.time}>{String(Math.floor(remaining/60)).padStart(2,'0')}:{String(remaining%60).padStart(2,'0')}</div>
        <div className={styles.buttons}>
          <button onClick={close}>Salir</button>
          <button className="create" onClick={()=>{
            if (paused) deadline.current = Date.now()+remaining*1000
            setPaused(!paused)
          }}>{paused?'Reanudar':'Pausar'}</button>
        </div>
      </> : <>
        <p>Completaste {Number(count)*timer.work} minutos de enfoque.</p>
        <button className="create" onClick={onClose}>Cerrar</button>
      </>}
    </section> : <form onSubmit={submit}>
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
          <p>{timer.work} min de enfoque y {timer.short_break} min de descanso. Pausa de {timer.long_break} min cada {timer.interval} {timer.interval===1?'bloque':'bloques'}.</p>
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
    </form>}
  </dialog>
}
