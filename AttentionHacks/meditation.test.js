import {test} from 'node:test'
import assert from 'node:assert/strict'
import {airflow,breathAt,cycleLength,mouthRadius} from './src/components/MeditationComponents/breathing.js'

test('la boca crece al inhalar y se reduce sin cerrarse al exhalar',()=>{
  const timer = {inhale:4,hold_in:0,exhale:4,hold_out:0}
  const radius = t=>mouthRadius(breathAt(timer,t))
  assert.ok(radius(0)>0 && radius(0)<radius(2) && radius(2)<radius(3.9))
  assert.ok(radius(3.9)>radius(4) && radius(4)>radius(6) && radius(6)>radius(7.9))
  assert.ok(radius(7.9)>0 && radius(8)>0)
})

test('la guía distingue los sonidos y solo cierra la boca en ambas retenciones',()=>{
  const timer = {inhale:4,hold_in:2,exhale:4,hold_out:2}
  for (const t of [4,5,10,11]) {
    assert.equal(mouthRadius(breathAt(timer,t)),0)
    assert.equal(airflow(breathAt(timer,t)),null)
  }
  const sound = t=>airflow(breathAt(timer,t))
  assert.ok(sound(2).airHz>sound(8).airHz)
  assert.ok(sound(2).bodyGain>sound(0.5).bodyGain)
  assert.ok(sound(7).bodyGain>sound(9).bodyGain)
})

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
