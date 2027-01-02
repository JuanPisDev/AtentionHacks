import {RouteSkeleton} from './Skeleton'
import {calendarAlarms} from '../services/planner'
import useGoals from './useGoals'
import SessionPlayer from './SessionPlayer'
import playerStyles from './PomodoroComponents/styles/PomodoroModal.module.css'
import {Avatar} from './Avatar'
import {request} from '../services/api.js'
import {Navigate, NavLink, Outlet, useLocation} from 'react-router-dom'
import {Suspense,useEffect, useState} from 'react'
import {useAuth} from '../context/AuthContext'
import Reminder from './AlarmsComponents/Reminder'
import {floorMinute,readAlarms,withHabits} from '../services/alarmClock'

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
      if (current) {
        setSaved(readAlarms('alarms:'+data.id))
        setProfile(data)
      }
    }).catch(() => { if (current) setFailed(true) })
    return () => { current = false }
  }, [isAuthenticated,attempt])
  function record(kind,minutes) {
    request('/profile/activity/', {method:'POST',body:JSON.stringify({kind,minutes})})
      .then(()=>setActivityVersion(n=>n+1))
      .catch(() => setActivityError(true))
  }
  const {pathname} = useLocation()
  const goals = useGoals(isAuthenticated,pathname,activityVersion)
  const [plan,setPlan]=useState(null)
  const [planFailed,setPlanFailed]=useState(false)
  useEffect(()=>{
    if(!isAuthenticated) return
    let active=true
    request('/planner/').then(data=>{if(active)setPlan(data)})
      .catch(()=>{if(active)setPlanFailed(true)})
    return ()=>{active=false}
  },[isAuthenticated])
  async function savePlan(changes) {
    setPlan(await request('/planner/',{method:'PUT',body:JSON.stringify({...plan,...changes})}))
  }
  const [saved,setSaved]=useState([])
  const [now,setNow]=useState(()=>floorMinute(Date.now()))
  const [storageError,setStorageError]=useState(false)
  useEffect(()=>{
    const refresh=()=>setNow(floorMinute(Date.now()))
    const timer=setInterval(refresh,1000)
    document.addEventListener('visibilitychange',refresh)
    return ()=>{
      clearInterval(timer)
      document.removeEventListener('visibilitychange',refresh)
    }
  },[])
  useEffect(()=>{
    if(!profile || !isAuthenticated) return
    try {
      localStorage.setItem('alarms:'+profile.id,JSON.stringify(saved))
      localStorage.removeItem('myAlarms')
    } catch { setStorageError(true) }
  },[saved,profile,isAuthenticated])
  const reminders=[...withHabits(saved.filter(a=>!a.calendar),goals.goalData?.goals || []),
    ...calendarAlarms(plan,saved,now)]
  const alarms=saved.filter(a=>!a.goalId && !a.calendar)
  function saveAlarm(alarm,remove=false) {
    setSaved(previous=>{
      const rest=previous.filter(a=>a.id!==alarm.id)
      if(remove) return rest
      if(alarm.calendar) {
        const {id,calendar,enabled,resumeAt,dismissed,snooze}=alarm
        return [...rest,{id,calendar,enabled,resumeAt,dismissed,snooze}]
      }
      const {id,goalId,days,enabled,resumeAt,dismissed,snooze}=alarm
      return [...rest,goalId?{id,goalId,days,enabled,resumeAt,dismissed,snooze}:alarm]
    })
  }
  if (!isAuthenticated) return <Navigate to="/auth" state={{from:pathname}} replace/>
  return <>
    <header className="bar">
      <NavLink className="brand" to="/"><img src="/favicon.svg" alt=""/>AttentionHacks</NavLink>
      {pathname.startsWith('/kanban/') ? <NavLink className="back-home" to="/kanban">← Tableros</NavLink> :
        pathname !== '/' && <NavLink className="back-home" to="/">← Inicio</NavLink>}
      <NavLink className="profile-link" to="/perfil" aria-label="Abrir perfil">
        {!profile && !failed?<span className="avatar sk-avatar" aria-hidden="true"/>:<Avatar profile={profile}/>}
      </NavLink>
    </header>
     {storageError && <p role="alert">No se pudieron guardar las alarmas en este navegador.</p>}
    {profile && <Reminder goals={goals} alarms={reminders} now={now} saveAlarm={saveAlarm} soundEnabled={profile.alarm_sound}/>}
    {activityError && <div className="ring" role="alert">No se guardó la sesión en las estadísticas.<button onClick={() => setActivityError(false)}>Cerrar</button></div>}
    <main className="workspace"><Suspense key={pathname} fallback={<RouteSkeleton/>}><Outlet context={{...goals,plan,savePlan,planFailed,startSession,sessions,expandSession:setExpanded,activityVersion,alarms,reminders,saveAlarm,now,profile,setProfile,failed,reload:()=>{setFailed(false);retry(n=>n+1)},record}}/></Suspense></main>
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