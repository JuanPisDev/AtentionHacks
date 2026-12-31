import AccountLink from '../components/AuthComponents/AccountLink'
import {api} from '../services/api'
import {useEffect,useState} from 'react'
import {Navigate,useLocation,useNavigate} from 'react-router-dom'
import {useAuth} from '../context/AuthContext'
import SignIn from '../components/AuthComponents/SignInForm'
import SignUp from '../components/AuthComponents/SignUpForm'

function RegistrationConfirmation({email,sentAt,back}) {
  const [until,setUntil]=useState(sentAt+60000)
  const [now,setNow]=useState(Date.now)
  const [busy,setBusy]=useState(false)
  const [notice,setNotice]=useState('')
  const waiting=now<until
  useEffect(()=>{
    if(!waiting) return
    const timer=setInterval(()=>setNow(Date.now()),1000)
    return ()=>clearInterval(timer)
  },[waiting])
  async function resend() {
    setBusy(true)
    try {
      const response=await fetch(api+'/auth/link/',{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({email,action:'verify'})
      })
      if(!response.ok) throw Error()
      const time=Date.now()
      setNow(time)
      setUntil(time+60000)
      setNotice('Reenvío solicitado. Revisa también el correo no deseado.')
    } catch {
      setNotice('No se pudo solicitar el enlace. Inténtalo de nuevo en un minuto.')
    } finally {setBusy(false)}
  }
  return <div className="account-link">
    <h2>Revisa tu correo</h2>
    <p>Ya se ha enviado la confirmación a <strong style={{overflowWrap:'anywhere'}}>{email}</strong>. Abre el enlace para confirmar tu cuenta.</p>
    <p>El enlace es válido durante 30 minutos.</p>
    <form onSubmit={e=>{e.preventDefault();resend()}}>
      <button type="submit" disabled={busy||waiting}>{busy?'Enviando…':'Reenviar correo de verificación'}</button>
      {waiting && <small>Podrás reenviarlo en {Math.ceil((until-now)/1000)} s.</small>}
    </form>
    {notice && <p role="status">{notice}</p>}
    <button onClick={back}>Volver al ingreso</button>
  </div>
}

export default function Auth() {
  const location = useLocation()
  const navigate=useNavigate()
  const params=Object.fromEntries(new URLSearchParams(location.hash.slice(1)))
  const link=params.token && ['verify','reset'].includes(params.action)?params:null
  const [mode,setMode]=useState('')
  const [register, setRegister] = useState(false)
  const {isAuthenticated} = useAuth()
  if (isAuthenticated && !link) return <Navigate to={location.state?.from || "/"} replace/>
  const confirmation=location.pathname==='/auth/confirmacion'
  if(confirmation && !location.state?.email) return <Navigate to="/auth" replace/>
  return <main className="access">
    <section className="intro">
      <div className="brand"><img src="/favicon.svg" alt=""/>AttentionHacks</div>
      <h1>Un espacio para concentrarte.</h1>
      <p>Organiza tus tareas, trabaja por intervalos y encuentra tiempo para respirar.</p>
      <div className="orbit" aria-hidden="true"/>
    </section>
    <section className="account">
      {confirmation?<RegistrationConfirmation email={location.state.email} sentAt={location.state.sentAt}
        back={()=>{setRegister(false);navigate('/auth',{replace:true})}}/>:link || mode?<AccountLink action={link?.action || mode} link={link} back={()=>{
        setMode('')
        navigate('/auth',{replace:true})
      }}/>:<>
      <div className="tabs">
        <button aria-pressed={!register} onClick={() => setRegister(false)}>Ingresar</button>
        <button aria-pressed={register} onClick={() => setRegister(true)}>Registrarme</button>
      </div>
      {register ? <SignUp onRegistered={email=>navigate('/auth/confirmacion',{replace:true,state:{email,sentAt:Date.now()}})}/> : <SignIn/>}
      {!register && <div className="access-help">
        <button onClick={()=>setMode('reset')}>¿Olvidaste tu contraseña?</button>
      </div>}
      </>}
    </section>
  </main>
}