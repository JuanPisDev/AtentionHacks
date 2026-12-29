export function nextPhase(timer, block, count) {
  if (block >= count) return 'finished'
  return block % timer.interval === 0 ? 'long_break' : 'short_break'
}

export function duration(timer, count) {
  const breaks = count - 1
  const long = Math.floor(breaks / timer.interval)
  return count * timer.work + (breaks-long) * timer.short_break + long * timer.long_break
}
