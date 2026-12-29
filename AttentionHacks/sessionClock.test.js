import {test} from 'node:test'
import assert from 'node:assert/strict'
import {timeline,readClock} from './src/components/sessionClock.js'

test('recupera la fase de Pomodoro tras varios límites de tiempo',()=>{
  const timer={work:25,short_break:5,long_break:15,interval:3}
  const plan=timeline({timer,kind:'focus',count:4})
  const at=minute=>readClock(plan,minute*60000,timer)
  assert.equal(at(0).time,'25:00')
  assert.equal(at(25).phase.name,'short_break')
  assert.equal(at(30).completed,1)
  assert.equal(at(86).phase.name,'long_break')
  assert.equal(at(86).completed,3)
  assert.equal(at(86).time,'14:00')
  assert.equal(at(125).finished,true)
  assert.equal(at(130).completed,4)
})

test('la meditación solo cuenta al terminar',()=>{
  const timer={inhale:4,hold_in:0,exhale:4,hold_out:0}
  const plan=timeline({timer,kind:'meditation',minutes:1})
  assert.equal(readClock(plan,4000,timer).breath.label,'Exhala')
  assert.equal(readClock(plan,59999,timer).completed,0)
  assert.equal(readClock(plan,60000,timer).completed,1)
})
