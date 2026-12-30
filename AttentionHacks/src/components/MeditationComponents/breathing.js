export const phases = [
  ['inhale','Inhala'],
  ['hold_in','Mantén'],
  ['exhale','Exhala'],
  ['hold_out','Pausa'],
]

export function cycleLength(timer) {
  return phases.reduce((sum,[key])=>sum+timer[key],0)
}

export function mouthRadius({label,expansion}) {
  // Keep the lips open between consecutive breaths without a hold.
  if (label === phases[0][1]) return 5 + 21 * Math.sin(expansion * Math.PI / 2)
  if (label === phases[2][1]) return 5 + 9 * expansion ** 1.6
  return 0
}

export function airflow({label,expansion}) {
  const inhale = label === phases[0][1]
  if (!inhale && label !== phases[2][1]) return null
  const t = inhale ? expansion : 1 - expansion
  // An intake builds gradually. An outward breath starts stronger and tapers off.
  const envelope = inhale
    ? (1 - Math.exp(-5*t)) * (1 - t**5)
    : (1 - Math.exp(-20*t)) * (1 - t)**1.4
  return {
    bodyHz: inhale ? 740 + 360*t : 520 - 220*t,
    airHz: inhale ? 2350 + 900*t : 1550 - 620*t,
    bodyGain: envelope * (inhale ? 0.089 : 0.18),
    airGain: envelope * (inhale ? 0.049 : 0.027),
  }
}

export function breathAt(timer,elapsed) {
  let offset = elapsed % cycleLength(timer)
  for (const [key,label] of phases) {
    const seconds = timer[key]
    if (offset < seconds) {
      const progress = offset/seconds
      const expansion = key==='inhale' ? progress : key==='exhale' ? 1-progress : key==='hold_in' ? 1 : 0
      return {label, expansion, left:Math.ceil(seconds-offset)}
    }
    offset -= seconds
  }
}
