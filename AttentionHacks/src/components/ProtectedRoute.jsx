import SessionPlayer from './SessionPlayer'
import playerStyles from './PomodoroComponents/styles/PomodoroModal.module.css'
import {Avatar} from './Avatar'
import {request} from '../services/api.js'
import {Navigate, NavLink, Outlet, useLocation} from 'react-router-dom'
import {useEffect, useState} from 'react'
import {useAuth} from '../context/AuthContext'
import alarmSound from '../assets/media/alarmSound.mp3'



function readAlarms() {
  try {
    const saved = JSON.parse(localStorage.getItem('myAlarms'))
    if (Array.isArray(saved)) return saved.map(alarm => {
      if (alarm.repeatMode !== 'NO' || alarm.due) return alarm
      const due = new Date()
      const [hour,minute] = alarm.alarmTime.split(':').map(Number)
      due.setHours(hour,minute,0,0)
      if (due.getTime() < Date.now()) due.setDate(due.getDate()+1)
      return {...alarm,due:due.getTime()}
    })
  } catch { /* El almacenamiento puede estar desactivado. */ }
  return []
}

function Reminder({alarms,soundEnabled}) {
  const [now, setNow] = useState(() => new Date())
  const [dismissed, dismiss] = useState('')
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  const time = now.toTimeString().slice(0,5)
  const minute = now.toDateString() + time
  const active = alarms.filter(a => a.alarmTime === time && (a.repeatMode === 'YES' ||
    (a.due && Math.floor(a.due / 60000) === Math.floor(now.getTime() / 60000))))
  const ringing = active.length > 0 && dismissed !== minute
  useEffect(() => {
    if (!ringing || !soundEnabled) return
    const sound = new Audio(alarmSound)
    sound.loop = true
    sound.play().catch(() => {}) // El aviso visual sigue disponible.
    return () => sound.pause()
  }, [ringing,soundEnabled])
  return ringing && <aside className="ring" role="alert">{time} · {active.map(a => a.alarmName).join(', ')}
    <button onClick={() => dismiss(minute)}>Detener</button></aside>
}

export default function ProtectedRoute() {
  const {isAuthenticated} = useAuth()
  const [profile,setProfile] = useState(null)
  const [failed,setFailed] = useState(false)
  const [attempt,retry] = useState(0)
  const [sessions,setSessions] = useState([])
  const [expanded,setExpanded] = useState(null)
  const [activityVersion,setActivityVersion] = useState(0)

  function startSession(config) {
    const session = {...config,started:Date.now()}
    setSessions(previous=>[...previous,session])
    setExpanded(config.kind)
  }

  function closeSession(kind) {
    setSessions(previous=>previous.filter(session=>session.kind!==kind))
    setExpanded(current=>current===kind?null:current)
  }

  const [activityError,setActivityError] = useState(false)
  useEffect(() => {
    if (!isAuthenticated) return
    let current = true
    request('/profile/').then(data => {
      if (current) setProfile(data)
    }).catch(() => { if (current) setFailed(true) })
    return () => { current = false }
  }, [isAuthenticated,attempt])
  function record(kind,minutes) {
    request('/profile/activity/', {method:'POST',body:JSON.stringify({kind,minutes})})
      .then(()=>setActivityVersion(n=>n+1))
      .catch(() => setActivityError(true))
  }
  const {pathname} = useLocation()
  const [alarms, setAlarms] = useState(readAlarms)
  useEffect(() => {
    if (isAuthenticated) localStorage.setItem('myAlarms', JSON.stringify(alarms))
  }, [alarms,isAuthenticated])
  if (!isAuthenticated) return <Navigate to="/auth" state={{from:pathname}} replace/>
  return <>
    <header className="bar">
      <NavLink className="brand" to="/"><img src="/favicon.svg" alt=""/>AttentionHacks</NavLink>
      {pathname.startsWith('/kanban/') ? <NavLink className="back-home" to="/kanban">← Tableros</NavLink> :
        pathname !== '/' && <NavLink className="back-home" to="/">← Inicio</NavLink>}
      <NavLink className="profile-link" to="/perfil" aria-label="Abrir perfil">
        <Avatar profile={profile}/>
      </NavLink>
    </header>
    <Reminder alarms={alarms} soundEnabled={profile?.alarm_sound}/>
    {activityError && <div className="ring" role="alert">No se guardó la sesión en las estadísticas.<button onClick={() => setActivityError(false)}>Cerrar</button></div>}
    <main className="workspace"><Outlet context={{startSession,sessions,expandSession:setExpanded,activityVersion,alarms,setAlarms,profile,setProfile,failed,reload:()=>{setFailed(false);retry(n=>n+1)},record}}/></main>
    {sessions.length>0 && <>
      <div aria-hidden="true" style={{height:sessions.length*90}}/>
      <div className={playerStyles.dock}>
        {sessions.map(session=><SessionPlayer key={session.kind} session={session}
          expanded={expanded===session.kind} expand={()=>setExpanded(session.kind)}
          minimize={()=>setExpanded(null)} close={()=>closeSession(session.kind)} record={record}/>)}
      </div>
    </>}
  </>
}