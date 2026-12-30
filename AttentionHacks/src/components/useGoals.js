import {useEffect,useRef,useState} from 'react'
import {request,localZone} from '../services/api'

export default function useGoals(enabled,pathname,activityVersion) {
  const [goalData,setData]=useState(null)
  const [goalError,setError]=useState('')
  const [goalBusy,setBusy]=useState(false)
  const [revision,refresh]=useState(0)
  const sequence=useRef(0)
  function reloadGoals(){refresh(n=>n+1)}

  useEffect(()=>{
    if(!enabled) return
    const seq=++sequence.current
    const now=new Date()
    const midnight=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1)
    const timer=setTimeout(reloadGoals,midnight-now+500)
    function onReturn() {
      if(document.visibilityState==='visible') reloadGoals()
    }
    document.addEventListener('visibilitychange',onReturn)
    request('/goals/'+localZone()).then(data=>{
      if(seq===sequence.current){setData(data);setError('')}
    }).catch(()=>{if(seq===sequence.current)setError('No se pudo actualizar tu actividad.')})
    return ()=>{
      clearTimeout(timer)
      document.removeEventListener('visibilitychange',onReturn)
      sequence.current++
    }
  },[enabled,pathname,activityVersion,revision])

  async function changeGoal(method,id,values) {
    setBusy(true)
    setError('')
    const seq=++sequence.current
    try {
      const data=await request('/goals/'+(id?id+'/':'')+localZone(),{method,body:JSON.stringify(values)})
      if(seq===sequence.current) setData(data)
      else reloadGoals()
      return true
    } catch {
      setError('No se pudo guardar. Revisa los datos y la conexión.')
      return false
    } finally {setBusy(false)}
  }
  return {goalData,goalError,goalBusy,changeGoal,reloadGoals}
}
