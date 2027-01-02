export const api = (import.meta.env?.VITE_API_URL || '/api').replace(/\/$/, '')

let pending
async function renew(refresh) {
  const response = await fetch(api + '/auth/token/refresh/', {
    method: 'POST', headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({refresh})
  })
  if (sessionStorage.getItem('refreshToken') !== refresh) throw Error('La sesión cambió.')
  if (!response.ok) {
    if ([400,401,403].includes(response.status)) window.dispatchEvent(new Event('session-expired'))
    throw Error('No se pudo renovar la sesión.')
  }
  const data = await response.json()
  if (sessionStorage.getItem('refreshToken') !== refresh) throw Error('La sesión cambió.')
  sessionStorage.setItem('accessToken', data.access)
  if (data.refresh) sessionStorage.setItem('refreshToken', data.refresh)
  window.dispatchEvent(new Event('session-renewed'))
  return data.access
}

export function localZone() {
  return '?tz=' + encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC')
}

export async function request(endpoint, options = {}) {
  if (options.method && (endpoint.startsWith('/kanban/items/') || endpoint==='/profile/activity/')) {
    endpoint += localZone()
  }
  const send = token => fetch(api + endpoint, {
    ...options, headers: {'Content-Type':'application/json', Authorization:'Bearer ' + token}
  })
  const token = sessionStorage.getItem('accessToken')
  const refresh = sessionStorage.getItem('refreshToken')
  let response = await send(token)
  if (response.status === 401 && refresh && refresh === sessionStorage.getItem('refreshToken')) {
    if (sessionStorage.getItem('accessToken') === token) {
      if (pending?.refresh !== refresh) {
        const promise = renew(refresh).finally(() => {
          if (pending?.promise === promise) pending = null
        })
        pending = {refresh, promise}
      }
      await pending.promise
    }
    response = await send(sessionStorage.getItem('accessToken'))
  }
  if (response.status===401 && !refresh && sessionStorage.getItem('accessToken')===token) {
    window.dispatchEvent(new Event('session-expired'))
  }
  if(response.status===409) throw Error('Tu calendario cambió en otra ventana. Recarga la página antes de continuar.')
  if (response.status === 400) {
    const details = await response.json()
    const messages = Object.entries(details).map(([key, value]) => {
      if (/already exists/i.test(String(value))) return key === 'email' ? 'El correo ya está registrado.' : 'El usuario ya está ocupado.'
      return String(value)
    })
    throw Error(messages.join(' '))
  }
  if (!response.ok) throw Error('Error de conexión (' + response.status + ')')
  return response.status === 204 ? null : response.json()
}