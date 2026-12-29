import {test} from 'node:test'
import assert from 'node:assert/strict'
import {breathAt,cycleLength} from './src/components/MeditationComponents/breathing.js'

test('omite las pausas de cero segundos y reinicia el ciclo',()=>{
  const timer = {inhale:5,hold_in:0,exhale:5,hold_out:0}
  assert.equal(cycleLength(timer),10)
  assert.deepEqual(breathAt(timer,5),{label:'Exhala',left:5,expansion:1})
  assert.deepEqual(breathAt(timer,10),{label:'Inhala',left:5,expansion:0})
})

test('conserva la expansión durante las pausas y calcula la fase tras un salto de tiempo',()=>{
  const timer = {inhale:4,hold_in:2,exhale:6,hold_out:2}
  assert.deepEqual(breathAt(timer,4),{label:'Mantén',left:2,expansion:1})
  assert.equal(breathAt(timer,9).expansion,0.5)
  assert.deepEqual(breathAt(timer,153),{label:'Pausa',left:1,expansion:0})
})
