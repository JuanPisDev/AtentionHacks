import {useLocation} from 'react-router-dom'
import TimerGallery from '../components/TimerGallery'
import PomodoroModule from '../components/PomodoroComponents/PomodoroModule'
import PomodoroModal from '../components/PomodoroComponents/PomodoroModal'

export default function Pomodoro() {
  const {state} = useLocation()
  return <>
    <small>Pomodoro</small>
    <h1>¿Cómo quieres concentrarte hoy?</h1>
    {state?.task && <p className="subtitle">Tarea en curso · {state.task}</p>}
    <TimerGallery kind="focus" endpoint="/pomodoros/" noun="tus Pomodoros" task={state?.task}
      createLabel="Crear Pomodoro personalizado" Card={PomodoroModule} Modal={PomodoroModal}/>
  </>
}
