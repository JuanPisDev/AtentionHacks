import ConfirmDialog from './ConfirmDialog'
import {useBreathSound} from './MeditationComponents/useBreathSound'
import BreathingFace from './MeditationComponents/BreathingFace'
import {useEffect,useRef,useState} from 'react'
import {timeline,readClock} from './sessionClock'
import styles from './PomodoroComponents/styles/PomodoroModal.module.css'
import breathStyles from './MeditationComponents/styles/RhythmModalStyles.module.css'

const labels = {work:'Enfoque',short_break:'Descanso corto',long_break:'Descanso largo'}

function PlayerDialog({children,titleId,minimize}) {
  const ref = useRef(null)
  useEffect(()=>{
    const dialog = ref.current
    dialog.showModal()
    return ()=>dialog.close()
  },[])
  return <dialog className={styles.modal} ref={ref} aria-labelledby={titleId}
    onCancel={event=>{event.preventDefault();minimize()}}>
    {children}
  </dialog>
}

export default function SessionPlayer({session,expanded,expand,minimize,close,record}) {
  const {kind,task,timer,count,minutes} = session
  const meditation = kind==='meditation'
  const name = meditation?'Meditación':'Pomodoro'
  const [segments] = useState(()=>timeline(session))
  const [elapsed,setElapsed] = useState(0)
  const [exitState,setExitState]=useState(null)
  const [paused,setPaused] = useState(false)
  const start = useRef(session.started)
  const registered = useRef(0)
  const {finished,phase,completed,progress,breath,time} = readClock(segments,elapsed,timer)
  const heading = finished ? 'Sesión completada' : paused ? 'En pausa' : breath?.label || labels[phase.name]
  const titleId = kind+'-active-title'
  const sound = useBreathSound(breath,paused)

  useEffect(()=>{
    if (paused || finished) return
    const tick = ()=>setElapsed(Math.max(0,Date.now()-start.current))
    const id = setInterval(tick,meditation && expanded ? 100 : 250)
    document.addEventListener('visibilitychange',tick)
    return ()=>{
      clearInterval(id)
      document.removeEventListener('visibilitychange',tick)
    }
  },[paused,finished,meditation,expanded])

  useEffect(()=>{
    while (registered.current < completed) {
      registered.current++
      record(kind,meditation ? minutes : timer.work)
    }
  },[completed,record,kind,meditation,minutes,timer.work])

  function toggle() {
    if (paused) start.current = Date.now()-elapsed
    else setElapsed(Math.max(0,Date.now()-start.current))
    setPaused(!paused)
  }

  function exit() {
    if (!paused) toggle()
    setExitState(paused?'paused':'running')
  }

  function cancelExit() {
    if (exitState==='running') toggle()
    setExitState(null)
  }

  const pauseLabel = paused?'Reanudar':'Pausar'
  if (!expanded) return <section className={styles.mini} aria-label={name}>
    <button className={styles.restore} onClick={expand} aria-label={'Ampliar '+name}>
      <span><b>{name} · {heading}</b><em>{task || timer.title}</em></span>
      <strong role="timer">{finished?'✓':time}</strong>
    </button>
    <button onClick={finished?close:toggle} aria-label={(finished?'Cerrar':pauseLabel)+' '+name}
      title={finished?'Cerrar':pauseLabel}>
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
        {finished ? <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="2"/> :
          <path fill="currentColor" d={paused?'M5 2l13 8L5 18z':'M4 3h4v14H4zM12 3h4v14h-4z'}/>}
      </svg>
    </button>
    <progress value={progress} max="1" aria-label={'Progreso de '+name}/>
  </section>

  return <><PlayerDialog titleId={titleId} minimize={minimize}>
    <div className={styles.top}>
      <small>{name}</small>
      <button onClick={minimize} className={styles.minimize}>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 12h12" stroke="currentColor" strokeWidth="2"/></svg>
        Minimizar
      </button>
    </div>
    <h2 id={titleId}>{timer.title}</h2>
    {task && <p>{task}</p>}
    <section className={styles.session}>
      <h3 aria-live="polite">{heading}</h3>
      {finished ? <>
        <p>Completaste {meditation?minutes:count*timer.work} min de {meditation?'meditación':'enfoque'}.</p>
        <button className={styles.primary} onClick={close}>Cerrar</button>
      </> : <>
        {breath ? <>
          <BreathingFace breath={breath} paused={paused}/>
          <button className={breathStyles.sound} onClick={sound.toggle} aria-pressed={sound.enabled}>
            <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill="none" aria-hidden="true">
              <path d="M3 9h4l5-4v14l-5-4H3Z"/>
              <path d={sound.enabled?'M16 8q4 4 0 8M19 5q7 7 0 14':'m16 9 6 6m0-6-6 6'}/>
            </svg>
            {sound.enabled?'Silenciar guía':'Activar sonido'}
          </button>
          {sound.error && <p role="status">El navegador no pudo reproducir el sonido.</p>}
        </> : <p>Bloque {phase.block} de {count}</p>}
        <div role="timer" className={breath?styles.breathTime:styles.time}>{time}</div>
        <progress value={progress} max="1" aria-label="Progreso de la fase"/>
        <div className={styles.buttons}>
          <button onClick={exit}>Salir</button>
          <button className={styles.primary} onClick={toggle}>{pauseLabel}</button>
        </div>
      </>}
    </section>
  </PlayerDialog>
    {exitState && <ConfirmDialog title={meditation?'¿Salir de la meditación?':'¿Salir de Pomodoro?'}
      confirmLabel="Salir" onConfirm={close} onCancel={cancelExit} danger>
      {meditation?'Esta meditación no se registrará.':'Se conservarán los bloques completados. Perderás el progreso del bloque actual.'}
    </ConfirmDialog>}
  </>
}
