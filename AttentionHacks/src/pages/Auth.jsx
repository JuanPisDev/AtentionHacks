import {useState} from 'react'
import {Navigate,useLocation} from 'react-router-dom'
import {useAuth} from '../context/AuthContext'
import SignIn from '../components/AuthComponents/SignInForm'
import SignUp from '../components/AuthComponents/SignUpForm'

export default function Auth() {
  const location = useLocation()
  const [register, setRegister] = useState(false)
  const {isAuthenticated} = useAuth()
  if (isAuthenticated) return <Navigate to={location.state?.from || "/"} replace/>
  return <main className="access">
    <section className="intro">
      <div className="brand"><img src="/favicon.svg" alt=""/>AttentionHacks</div>
      <h1>Un espacio para concentrarte.</h1>
      <p>Organiza tus tareas, trabaja por intervalos y encuentra tiempo para respirar.</p>
      <div className="orbit" aria-hidden="true"/>
    </section>
    <section className="account">
      <div className="tabs">
        <button aria-pressed={!register} onClick={() => setRegister(false)}>Ingresar</button>
        <button aria-pressed={register} onClick={() => setRegister(true)}>Registrarme</button>
      </div>
      {register ? <SignUp/> : <SignIn/>}
    </section>
  </main>
}