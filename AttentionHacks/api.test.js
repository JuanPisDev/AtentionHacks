import {test} from 'node:test'
import assert from 'node:assert/strict'
import {getLists} from './src/services/kanbanApi.js'

function session(t) {
  const tokens = new Map([['accessToken','old'],['refreshToken','refresh']])
  Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{
    getItem:key=>tokens.get(key), setItem:(key,value)=>tokens.set(key,value)
  }})
  globalThis.window = new EventTarget()
  t.after(() => {delete globalThis.sessionStorage; delete globalThis.window})
  return tokens
}

test('dos solicitudes simultáneas comparten la renovación', async t => {
  const tokens = session(t)
  let renewals = 0
  t.mock.method(globalThis,'fetch',async (url,options) => {
    if (url.endsWith('/auth/token/refresh/')) {
      renewals++
      assert.equal(JSON.parse(options.body).refresh,'refresh')
      return Response.json({access:'new'})
    }
    assert.ok(url.endsWith('/kanban/lists/'))
    return options.headers.Authorization === 'Bearer new' ?
      Response.json([]) : new Response(null,{status:401})
  })
  assert.deepEqual(await Promise.all([getLists(),getLists()]),[[],[]])
  assert.equal(renewals,1)
  assert.equal(tokens.get('accessToken'),'new')
})

test('una renovación rechazada avisa al proveedor de sesión', async t => {
  session(t)
  let expired = false
  window.addEventListener('session-expired',()=>{expired=true})
  t.mock.method(globalThis,'fetch',async () => new Response(null,{status:401}))
  await assert.rejects(getLists(),/renovar/)
  assert.equal(expired,true)
})