import test from 'node:test'
import assert from 'node:assert/strict'
import {calendarAlarms,weekDays} from './src/services/planner.js'
import {nextAlarm,minute} from './src/services/alarmClock.js'

const start=+new Date('2027-01-04T09:00')
const booking={id:'1',date:'2027-01-04',start:540,alarm:true,name:'Leer',days:[]}
const alarm=(b=booking,saved=[])=>calendarAlarms({bookings:[b]},saved,start-minute)[0]

test('la semana cruza el año desde el lunes',()=>{
  assert.equal(weekDays('2027-01-01')[0],'2026-12-28')
})
test('la alarma única respeta la fecha y se retira al borrar',()=>{
  assert.equal(nextAlarm(alarm(),start-7*86400000),start)
  assert.equal(nextAlarm(alarm(),start+minute),null)
  assert.deepEqual(calendarAlarms({bookings:[]},[alarm()],start),[])
})
test('el aviso semanal comienza a partir de la reserva y admite pausa',()=>{
  const b={...booking,days:[1]}
  assert.equal(nextAlarm(alarm(b),start-14*86400000),start)
  assert.equal(nextAlarm(alarm(b),start+minute),+new Date('2027-01-11T09:00'))
  assert.equal(nextAlarm(alarm(b,[{id:alarm(b).id,enabled:false}]),start),null)
})
