import {mouthRadius} from './breathing'
import styles from './styles/RhythmModalStyles.module.css'

export default function BreathingFace({breath,paused}) {
  const radius = mouthRadius(breath)
  const width = radius || 22
  const height = radius * 4/3
  const curve = radius ? 0 : 7
  const left = 100 - width
  const right = 100 + width

  return <div className={styles.guide} data-paused={paused}>
    <svg viewBox="0 0 200 132" aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round">
      <path strokeWidth="6" d="M27 32 Q49 53 71 32 M129 32 Q151 53 173 32"/>
      <path className={styles.mouth} strokeWidth="4.5" fill="currentColor"
        d={`M${left} 91 C${left} ${91+curve-height} ${right} ${91+curve-height} ${right} 91
            C${right} ${91+curve+height} ${left} ${91+curve+height} ${left} 91 Z`}/>
    </svg>
    <strong>{breath.left} s</strong>
  </div>
}
