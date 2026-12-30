import test from 'node:test'
import assert from 'node:assert/strict'
import {normalize,nextAlarm,minute,pauseUntil,resume,withHabits} from './src/services/alarmClock.js'

const at=(day,hour=9,min=0)=>+new Date(2026,0,day,hour,min)
const friday=at(2)
const daily=normalize({alarmTime:'09:00',repeatMode:'YES'},friday)
const office={...daily,days:[1,2,3,4,5]}

test('conserva alarmas antiguas y respeta los días de semana en hora local',()=>{
  assert.equal(nextAlarm(daily,friday+40000),friday)
  assert.equal(nextAlarm(daily,friday+minute),at(3))
  assert.equal(nextAlarm(office,friday+minute),at(5))
  assert.equal(nextAlarm({...office,days:[0]},friday),at(4))
})

test('desactivar, omitir y pausar hasta el fin de semana',()=>{
  const disabled={...office,enabled:false}
  assert.equal(nextAlarm(disabled,friday),null)
  assert.equal(nextAlarm(resume(disabled,friday-1),friday),friday)
  assert.equal(nextAlarm(pauseUntil(office,friday+minute),friday),at(5))
  assert.equal(nextAlarm(pauseUntil(office,at(10,0)),friday),at(12))
})

test('un aviso único pospuesto puede detenerse y reactivarse',()=>{
  const once=normalize({alarmTime:'09:00',repeatMode:'NO'},friday-1)
  assert.equal(nextAlarm(once,friday+minute),null)
  const later={...once,dismissed:friday,snooze:friday+10*minute}
  assert.equal(nextAlarm(later,friday),at(2,9,10))
  assert.equal(nextAlarm({...later,dismissed:later.snooze},later.snooze),null)
  assert.equal(nextAlarm(resume(once,friday+minute),friday+minute),at(3))
  assert.equal(nextAlarm(pauseUntil(once,at(7,0)),friday),at(7))
})

test('cumplir una meta silencia el día y conserva sus días personalizados',()=>{
  const goal={id:9,kind:'alarm',alarm_time:'09:00:00',title:'Leer',done:true}
  const [a]=withHabits([{...office,id:'habit-9',goalId:9}],[goal])
  assert.equal(nextAlarm(a,friday),at(5))
  assert.deepEqual(withHabits([a],[]),[])
})
