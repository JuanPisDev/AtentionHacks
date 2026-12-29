import styles from '../PomodoroComponents/styles/PomodoroModule.module.css'
import extra from './styles/RhythmStyles.module.css'
import {cycleLength, phases} from './breathing'

export default function Rhythm({timer,open}) {
  return <article className={styles.card}>
    <button className={styles.start} onClick={()=>open('start')} aria-label={'Usar '+timer.title}>
      <span className={styles.clock}>
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" aria-hidden="true">
          <path d="M24 40C10 28 14 15 24 6c10 9 14 22 0 34Z"/>
          <path d="M24 40C10 40 4 31 3 18c7 1 11 4 14 9m7 13c14 0 20-9 21-22-7 1-11 4-14 9"/>
        </svg>
      </span>
      <span className={styles.name}>{timer.title}</span>
      <span className={styles.times+' '+extra.phases}>
        {phases.map(([key,label])=><span key={key}><b>{timer[key]} s</b>{label}</span>)}
        <span className={styles.frequency}>{timer.minutes} min · Ciclo de {cycleLength(timer)} segundos</span>
      </span>
      <span className={styles.arrow} aria-hidden="true">→</span>
    </button>
    <div className={styles.actions}>
      <button onClick={()=>open('edit')} aria-label={'Editar '+timer.title}>Editar</button>
      <button onClick={()=>open('delete')} aria-label={'Eliminar '+timer.title}>Eliminar</button>
    </div>
  </article>
}
