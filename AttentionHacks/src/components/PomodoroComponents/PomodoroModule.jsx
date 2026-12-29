import styles from './styles/PomodoroModule.module.css'

export default function PomodoroModule({timer,open}) {
  return <article className={styles.card}>
    <button className={styles.start} onClick={()=>open('start')} aria-label={'Usar '+timer.title}>
      <span className={styles.clock}>
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
          <circle cx="24" cy="27" r="17"/>
          <path d="M19 4h10m-5 0v6m13 4 4-4M24 17v10l7 4"/>
        </svg>
      </span>
      <span className={styles.name}>{timer.title}</span>
      <span className={styles.times}>
        <span><b>{timer.work} min</b>Enfoque</span>
        <span><b>{timer.short_break} min</b>Pausa corta</span>
        <span><b>{timer.long_break} min</b>Pausa larga</span>
        <span className={styles.frequency}>Descanso largo cada {timer.interval} {timer.interval===1?'bloque':'bloques'}</span>
      </span>
      <span className={styles.arrow} aria-hidden="true">→</span>
    </button>
    <div className={styles.actions}>
      <button onClick={()=>open('edit')} aria-label={'Editar '+timer.title}>Editar</button>
      <button onClick={()=>open('delete')} aria-label={'Eliminar '+timer.title}>Eliminar</button>
    </div>
  </article>
}
