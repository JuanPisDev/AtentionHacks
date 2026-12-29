export const phases = [
  ['inhale','Inhala'],
  ['hold_in','Mantén'],
  ['exhale','Exhala'],
  ['hold_out','Pausa'],
]

export function cycleLength(timer) {
  return phases.reduce((sum,[key])=>sum+timer[key],0)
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
