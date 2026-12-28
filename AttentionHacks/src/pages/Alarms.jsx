import {useOutletContext} from "react-router-dom"
import Alarm from "../components/AlarmsComponents/Alarm"
import AlarmModal from "../components/AlarmsComponents/AlarmModalComponents/AlarmModal";
import NewElementButton from "../components/SharedComponents/NewElementButton.jsx"
import { useState, useEffect } from "react"
import styles from "../components/AlarmsComponents/AlarmsStyles/AlarmsStyles.module.css"


function Alarms() {

  const [isCreatingAlarm, setIsCreatingAlarm] = useState(false);
  const [editingAlarm, setEditingAlarm] = useState(null);
  const {alarms, setAlarms} = useOutletContext()
  useEffect(() => {
  if (isCreatingAlarm) {
      document.body.style.overflow = 'hidden';
  } else {
     document.body.style.overflow = '';
  }
  

    return () => {
      document.body.style.overflow= '';
    }

}, [isCreatingAlarm])



  return (
    <>
      <h1 className={styles.title}>Alarmas</h1>
      <div className={styles.alarmsSection}>
      <NewElementButton buttonName={"+ Nueva alarma"} onClick={() => {setIsCreatingAlarm(true); setEditingAlarm(null);}}/>
      {isCreatingAlarm && 
      <div className={styles.overlay} 
      onClick={()=> { setIsCreatingAlarm(false); setEditingAlarm(null);}}>
      <AlarmModal 
      editingAlarm={editingAlarm} 

      onSave={
        
        (newAlarm)=> {
          if(editingAlarm == null){          
          setAlarms(prevAlarms => [...prevAlarms,newAlarm]); setEditingAlarm(null);
          } else {
            setAlarms(prevAlarms => 
              prevAlarms.map(alarm =>
            newAlarm.id === alarm.id 
            ? newAlarm
            : alarm
          )); 
          setEditingAlarm(null);
        }}}
        onClose={() => {setIsCreatingAlarm(false); setEditingAlarm(null);} }/>
      </div>

      }
      <div className={styles.alarms}>
        {!alarms.length && <p>Aún no tienes alarmas. Mantén la aplicación abierta para recibir avisos.</p>}
        {alarms.map((alarm) => (
          <Alarm key={alarm.id} name={alarm.alarmName} time={alarm.alarmTime} repeat={alarm.repeatMode} due={alarm.due}
          isEditing={() => {setEditingAlarm(alarm); setIsCreatingAlarm(true);}}
          deleteAlarm={() => {
            setAlarms(prevAlarms => 
              prevAlarms.filter(noDeletedAlarm =>
            noDeletedAlarm.id !== alarm.id 
          ))}}
          />
          
           
        ))}
      </div>
      
      </div>
    </>
  )
}

export default Alarms