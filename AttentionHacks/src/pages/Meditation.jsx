import TimerGallery from '../components/TimerGallery'
import Rhythm from '../components/MeditationComponents/Rhythm'
import RhythmModal from '../components/MeditationComponents/RhythmModal'

export default function Meditation() {
  return <>
    <small>Meditación</small>
    <h1>¿A qué ritmo quieres respirar hoy?</h1>
    <TimerGallery kind="meditation" endpoint="/meditations/" noun="tus meditaciones"
      createLabel="Crear meditación personalizada" Card={Rhythm} Modal={RhythmModal}/>
  </>
}
