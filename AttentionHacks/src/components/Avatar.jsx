import './Avatar.css'
import {useState} from 'react'
import {useOutletContext} from 'react-router-dom'
import {request} from '../services/api'

export function Avatar({profile}) {
  return profile?.avatar ? <img className="avatar" src={profile.avatar} alt=""/> :
    <span className="avatar" aria-hidden="true">{(profile?.first_name || profile?.username || '•')[0].toUpperCase()}</span>
}

export function PhotoEditor() {
  const {profile,setProfile} = useOutletContext()
  const [message,setMessage] = useState('')
  const [busy,setBusy] = useState(false)

  async function update(file) {
    setBusy(true)
    try {
      let avatar = ''
      if (file) {
        if (file.size > 8*1024*1024 || !['image/jpeg','image/png','image/webp'].includes(file.type)) {
          return setMessage('Elige una foto JPG, PNG o WebP de hasta 8 MB.')
        }
        const image = await createImageBitmap(file)
        const canvas = document.createElement('canvas')
        canvas.width = canvas.height = 256
        const size = Math.min(image.width,image.height)
        canvas.getContext('2d').drawImage(image,(image.width-size)/2,(image.height-size)/2,size,size,0,0,256,256)
        image.close()
        avatar = canvas.toDataURL('image/jpeg',0.85)
      }
      const saved = await request('/profile/',{method:'PATCH',body:JSON.stringify({avatar})})
      setProfile(previous=>({...previous,avatar:saved.avatar}))
      setMessage(file ? 'Foto actualizada.' : 'Foto eliminada.')
    } catch {
      setMessage('No se pudo actualizar la foto. Revisa la imagen y la conexión.')
    } finally {
      setBusy(false)
    }
  }

  return <section className="photo-editor">
    <label>Foto de perfil
      <input type="file" disabled={busy} accept="image/jpeg,image/png,image/webp" onChange={e=>{
        const file = e.target.files[0]
        e.target.value = ''
        if (file) update(file)
      }}/>
    </label>
    {profile.avatar && <button disabled={busy} onClick={()=>update(null)}>Quitar foto</button>}
    <p role="status">{busy ? 'Guardando…' : message || 'Se guarda al elegirla y se recorta al centro.'}</p>
  </section>
}