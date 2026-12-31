import {useState} from 'react'
import {api} from '../../services/api'
import {useAuth} from '../../context/AuthContext'

export default function AccountLink({action,link,back}) {
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [message,setMessage]=useState('')
  const {logout}=useAuth()
  const reset=action==='reset'
  async function submit(event) {
    event.preventDefault()
    const fields=Object.fromEntries(new FormData(event.currentTarget))
    if(fields.password!==fields.confirm) return setError('Las contraseñas no coinciden.')
    setBusy(true)
    setError('')
    try {
      const response=await fetch(api+(link?'/auth/confirm/':'/auth/link/'),{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({action,email:fields.email,password:fields.password,uid:link?.uid,token:link?.token})
      })
      if(response.status===429) throw Error('Demasiados intentos. Espera un minuto.')
      if(!response.ok) {
        if(response.status!==400) throw Error('No se pudo completar la solicitud.')
        const details=await response.json()
        throw Error(Array.isArray(details)?details.join(' '):'Revisa los datos o solicita otro enlace.')
      }
      if(link && reset) logout()
      setMessage(!link?'Si corresponde, recibirás un enlace válido durante 30 minutos. Revisa también el correo no deseado.':
        reset?'Contraseña actualizada. Ingresa con tu nueva contraseña.':'Correo verificado. Ya puedes continuar.')
    } catch(err) {
      setError(err instanceof TypeError?'No se pudo conectar con el servidor.':err.message)
    } finally {setBusy(false)}
  }
  return <div className="account-link">
    <h2>{reset?(link?'Nueva contraseña':'Recuperar contraseña'):'Verificar mi correo'}</h2>
    {message?<p role="status">{message}</p>:<form onSubmit={submit}>
      {!link?<label>Correo de tu cuenta<input required type="email" name="email" autoComplete="email"/></label>:
        reset?<>
          <label>Nueva contraseña<input type="password" required name="password" minLength={8} maxLength={256} autoComplete="new-password"/></label>
          <label>Repetir contraseña<input type="password" required name="confirm" autoComplete="new-password"/></label>
        </>:<p>Confirma que solicitaste verificar esta dirección en AttentionHacks.</p>}
      {error && <p role="alert">{error}</p>}
      <button type="submit" disabled={busy}>{busy?'Procesando…':!link?'Enviar enlace':reset?'Guardar contraseña':'Confirmar correo'}</button>
    </form>}
    <button onClick={back}>{message?'Continuar':'Volver al ingreso'}</button>
  </div>
}
