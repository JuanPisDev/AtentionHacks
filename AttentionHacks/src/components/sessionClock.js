import {nextPhase} from './PomodoroComponents/schedule.js'
import {breathAt} from './MeditationComponents/breathing.js'

export function timeline({kind,timer,count,minutes}) {
  if (kind==='meditation') return [{name:'breathing',start:0,end:minutes*60000,block:1}]
  const segments = []
  let start = 0
  function add(name,block) {
    const end = start + timer[name]*60000
    segments.push({name,block,start,end})
    start = end
  }
  for (let block=1;block<=count;block++) {
    add('work',block)
    const rest = nextPhase(timer,block,count)
    if (rest!=='finished') add(rest,block)
  }
  return segments
}

export function readClock(segments,elapsed,timer) {
  const phase = segments.find(segment=>segment.end>elapsed)
  const finished = !phase
  const completed = finished ? segments.at(-1).block : phase.block-Number(['work','breathing'].includes(phase.name))
  const breath = phase?.name==='breathing' ? breathAt(timer,elapsed/1000) : null
  const progress = finished ? 1 : (elapsed-phase.start)/(phase.end-phase.start)
  const remaining = finished ? 0 : Math.ceil((phase.end-elapsed)/1000)
  const time = [Math.floor(remaining/60),remaining%60].map(n=>String(n).padStart(2,'0')).join(':')
  return {phase,completed,finished,breath,progress,time}
}
