import test from 'node:test'
import assert from 'node:assert/strict'
import {duration,nextPhase} from './src/components/PomodoroComponents/schedule.js'

const timer = {work:25,short_break:5,long_break:15,interval:2}

test('alterna descansos sin añadir una pausa final',()=>{
  assert.deepEqual([1,2,3,4,5].map(n=>nextPhase(timer,n,5)),
    ['short_break','long_break','short_break','long_break','finished'])
  assert.equal(duration(timer,5),165)
  assert.equal(duration(timer,4),125)
})

test('un bloque y descansos largos en cada intervalo',()=>{
  assert.equal(duration(timer,1),25)
  assert.equal(nextPhase(timer,1,1),'finished')
  assert.equal(duration({...timer,interval:1},3),105)
})
