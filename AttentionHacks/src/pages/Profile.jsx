import './Profile.css'
import Skeleton from '../components/Skeleton'
import {Achievements,Heatmap} from '../components/GoalHistory'
import {Avatar, PhotoEditor} from '../components/Avatar'
import {useEffect, useState} from 'react'
import {useOutletContext} from 'react-router-dom'
import {useAuth} from '../context/AuthContext'
import {request} from '../services/api'

function Statistics({goal}) {
  const {activityVersion} = useOutletContext()
  const [data,setData] = useState(null)
  const [failed,setFailed] = useState(false)
  const [attempt,retry] = useState(0)
  useEffect(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
    request('/profile/activity/?tz=' + encodeURIComponent(tz))
      .then(setData).catch(() => setFailed(true))
  }, [attempt,activityVersion])
  if (failed) return <><p role="alert">No se pudo cargar la actividad. <button onClick={() => {
    setFailed(false)
    retry(n=>n+1)
  }}>Reintentar</button></p><Heatmap/></>
  if (!data) return <Skeleton kind="stats" label="Cargando estadísticas"/>
  const days = Object.entries(data.days)
  const today = days.at(-1)[1].focus
  const peak = Math.max(1,...days.map(([,d])=>d.focus+d.meditation))
  const {focus,meditation} = data.totals
  return <>
    <div className="progress-card">
      <small>Enfoque de hoy</small>
      <h2>{today} de {goal} min</h2>
      <progress value={Math.min(today,goal)} max={goal} aria-label="Meta diaria de enfoque"/>
      <p>{today >= goal ? '¡Meta alcanzada!' : 'Te faltan ' + (goal-today) + ' min para alcanzar tu meta.'}</p>
    </div>
    <Heatmap/>
    <section className="week">
      <h2>Últimos 7 días</h2>
      <p><i/> Enfoque <i/> Meditación · minutos</p>
      <div className="chart">{days.map(([key,d])=>{
        const date = new Date(key+'T12:00:00')
        const description = date.toLocaleDateString('es-CO') + ' · Enfoque ' + d.focus + ' min · Meditación ' + d.meditation + ' min'
        return <div key={key} role="img" title={description} aria-label={description}>
          <b>{d.focus+d.meditation}</b>
          <div className="track">
            <span style={{height:100*d.meditation/peak+'%'}}/>
            <span style={{height:100*d.focus/peak+'%'}}/>
          </div>
          {date.toLocaleDateString('es-CO',{weekday:'short'})}
        </div>
      })}</div>
    </section>
    <h2>Totales de tu cuenta</h2>
    <div className="metrics">
      <div><strong>{focus?.minutes || 0} min</strong>{focus?.sessions || 0} bloques Pomodoro</div>
      <div><strong>{meditation?.minutes || 0} min</strong>{meditation?.sessions || 0} meditaciones</div>
      <div><strong>{data.lists}</strong>Listas actuales</div>
      <div><strong>{data.tasks}</strong>Tareas actuales</div>
    </div>
    <p>El historial comienza con las sesiones completadas desde que se activaron las estadísticas.</p>
  </>
}

function EditProfile({settings}) {
  const {logout}=useAuth()
  const {profile,setProfile} = useOutletContext()
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [notice,setNotice] = useState('')
  const [email,setEmail] = useState(profile.email)
  const [password,setPassword] = useState('')
  const sensitive = email.trim() !== profile.email || password.length > 0

  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form))
    setError('')
    setNotice('')
    if (settings) {
      values.alarm_sound = Boolean(values.alarm_sound)
    } else {
      if (password !== values.confirm) return setError('Las contraseñas nuevas no coinciden.')
      delete values.confirm
      if (!password) delete values.new_password
    }
    setBusy(true)
    try {
      const updated = await request('/profile/',{method:'PATCH',body:JSON.stringify(values)})
      if(values.new_password) return logout()
      setProfile(previous=>({...updated,avatar:previous.avatar}))
      setPassword('')
      setEmail(updated.email)
      if (!settings) {
        form.elements.confirm.value = ''
        if (form.elements.current_password) form.elements.current_password.value = ''
      }
      setNotice(settings ? 'Preferencias guardadas.' : 'Cuenta actualizada.')
    } catch (err) {
      setError(err instanceof TypeError ? 'No se pudo conectar con el servidor.' : err.message)
    } finally {
      setBusy(false)
    }
  }
  return <form className="profile-form" onSubmit={submit} onChange={()=>{setError('');setNotice('')}}>
    <fieldset disabled={busy}>
      {settings ? <>
        <h2>Preferencias</h2>
        <label>Meta diaria de enfoque en minutos
          <input name="daily_goal" type="number" min="1" max="1440" required defaultValue={profile.daily_goal}/>
        </label>
        <p>Los bloques de trabajo completados en Pomodoro suman minutos a tu meta.</p>
        <label className="check"><input type="checkbox" name="alarm_sound" defaultChecked={profile.alarm_sound}/>Sonido de las alarmas</label>
        <p>Los avisos visuales seguirán apareciendo mientras tengas la aplicación abierta.</p>
      </> : <>
        <h2>Datos personales</h2>
        <div className="paired">
          <label>Nombre<input name="first_name" autoComplete="given-name" maxLength={150} defaultValue={profile.first_name}/></label>
          <label>Apellido<input name="last_name" autoComplete="family-name" maxLength={150} defaultValue={profile.last_name}/></label>
        </div>
        <label>Nombre de usuario<input name="username" autoComplete="username" required maxLength={150} defaultValue={profile.username}/></label>
        <small>{profile.email_verified?'Correo verificado ✓':'Correo pendiente de verificación · Revisa tu bandeja de entrada'}</small>
        <label>Correo electrónico<input name="email" autoComplete="email" type="email" value={email} required onChange={e=>setEmail(e.target.value)}/></label>
        <h2>Seguridad</h2>
        <p>Deja estos campos vacíos para conservar tu contraseña.</p>
        <div className="paired">
          <label>Nueva contraseña<input name="new_password" autoComplete="new-password" type="password" minLength={8} value={password} onChange={e=>setPassword(e.target.value)}/></label>
          <label>Repetir contraseña<input name="confirm" autoComplete="new-password" type="password" required={Boolean(password)}/></label>
        </div>
        {sensitive && <label>Contraseña actual<input name="current_password" autoComplete="current-password" type="password" required/></label>}
      </>}
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      <button className="create" type="submit">{busy ? 'Guardando…' : 'Guardar cambios'}</button>
    </fieldset>
  </form>
}

export default function Profile() {
  const {profile,failed,reload} = useOutletContext()
  const {logout} = useAuth()
  const [tab,setTab] = useState(location.hash==='#logros'?'Logros':'Estadísticas')
  const name = profile && ([profile.first_name,profile.last_name].filter(Boolean).join(' ') || profile.username)
  return <div className="profile">
    <h1>Mi perfil</h1>
    {failed ? <p role="alert">No se pudo cargar la cuenta. <button onClick={reload}>Reintentar</button></p> :
      !profile ? <Skeleton kind="profile" label="Cargando perfil"/> :
      <div className="profile-layout">
        <aside>
          <div className="identity">
            <Avatar profile={profile}/>
            <h2>{name}</h2>
            <p>@{profile.username}</p>
            <p>Desde {new Date(profile.date_joined).toLocaleDateString('es-CO',{month:'long',year:'numeric'})}</p>
          </div>
          <div className="profile-menu">
            {['Estadísticas','Logros','Cuenta','Configuración'].map(label=>
              <button key={label} aria-pressed={tab===label} onClick={()=>setTab(label)}>{label}</button>)}
          </div>
        </aside>
        <section className="profile-content" aria-label={tab}>
          {tab==='Cuenta' && <PhotoEditor/>}
          {tab==='Logros' ? <Achievements/> : tab==='Estadísticas' ? <Statistics goal={profile.daily_goal}/> :
            <EditProfile key={tab} settings={tab==='Configuración'}/>}
        </section>
      </div>}
    <footer className="profile-footer">
      <button type="button" onClick={() => {
        if (window.confirm('¿Quieres cerrar sesión en este dispositivo?')) logout()
      }}>Cerrar sesión</button>
    </footer>
  </div>
}
