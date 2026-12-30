import {useEffect, useRef, useState} from 'react'
import {airflow} from './breathing'

// Blend a low, resonant layer with the softer hiss of air passing the lips.
function createAir(context) {
  const noise = context.createBuffer(1,context.sampleRate*7,context.sampleRate)
  const samples = noise.getChannelData(0)
  let pressure = 1
  for (let i=0;i<samples.length;i++) {
    if (i%Math.round(context.sampleRate/24)===0) pressure = 0.85 + Math.random()*0.3
    samples[i] = (Math.random()*2-1)*pressure
  }
  const source = context.createBufferSource()
  source.buffer = noise
  source.loop = true
  function layer(q) {
    const filter = context.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.value = q
    const gain = context.createGain()
    gain.gain.value = 0
    source.connect(filter).connect(gain).connect(context.destination)
    return {frequency:filter.frequency,level:gain.gain}
  }
  const body = layer(1.35)
  const air = layer(0.95)
  source.start()
  return {context,body,air}
}

export function useBreathSound(breath,paused) {
  const audio = useRef(null)
  const [enabled,setEnabled] = useState(false)
  const [error,setError] = useState(false)
  const active = Boolean(breath)
  const label = breath?.label
  const expansion = breath?.expansion

  async function toggle() {
    if (enabled) {
      setEnabled(false)
      return
    }
    setError(false)
    try {
      if (!audio.current) audio.current = createAir(new AudioContext())
      await audio.current.context.resume()
      if (audio.current) setEnabled(true)
    } catch {
      setError(true)
    }
  }

  useEffect(()=>{
    if (!audio.current) return
    const {context,body,air} = audio.current
    const flow = enabled && !paused && airflow({label,expansion})
    const now = context.currentTime
    body.level.setTargetAtTime(flow ? flow.bodyGain : 0,now,0.04)
    air.level.setTargetAtTime(flow ? flow.airGain : 0,now,0.04)
    if (flow) {
      body.frequency.setTargetAtTime(flow.bodyHz,now,0.07)
      air.frequency.setTargetAtTime(flow.airHz,now,0.07)
    }
  },[enabled,paused,label,expansion])

  useEffect(()=>{
    if (!active || !enabled) return
    return ()=>{
      audio.current?.context.close()
      audio.current = null
    }
  },[active,enabled])

  return {toggle,enabled,error}
}
