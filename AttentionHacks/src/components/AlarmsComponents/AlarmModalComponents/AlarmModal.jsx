import { useEffect } from "react";
import styles from "../AlarmsStyles/AlarmModalStyles.module.css"
import { useState } from "react"

function AlarmModal({onClose, onSave, editingAlarm}) {

    const [alarmName, setAlarmName] = useState('');
    const [alarmTime, setAlarmTime] = useState('');
    const [repeatMode, setRepeatMode] = useState('');
    useEffect(() => {
        if(editingAlarm == null){
            setAlarmName("")
            setAlarmTime("")
            setRepeatMode("")
        } else {
            setAlarmName(editingAlarm.alarmName)
            setAlarmTime(editingAlarm.alarmTime)
            setRepeatMode(editingAlarm.repeatMode)   
        }
    },[editingAlarm])

    const handleSubmit = (e) => {
        e.preventDefault();
        if(!alarmName || !alarmTime || !repeatMode) return;
        let alarm;
        if(editingAlarm == null){
            alarm={
                id: crypto.randomUUID(),
                alarmName, 
                alarmTime, 
                repeatMode
            }
        } else {
            alarm={
                id: editingAlarm.id,
                alarmName, 
                alarmTime, 
                repeatMode
            }
        }

        if (repeatMode === "NO") {
            const due = new Date()
            const [hour, minute] = alarmTime.split(":").map(Number)
            due.setHours(hour, minute, 0, 0)
            if (due.getTime() < Date.now()) due.setDate(due.getDate() + 1)
            alarm.due = due.getTime()
        }
        onSave(alarm);
        onClose();
    }



  return (
    <>
        <form id="myFormulary" className={styles.alarmModal} onSubmit={handleSubmit} onClick={(e) => e.stopPropagation()}>
            <label className={styles.alarmTitle} htmlFor="alarmName">Nombre</label>
            <input className={styles.alarmInput} id="alarmName" type="text"  value={alarmName} onChange={ev => setAlarmName(ev.target.value)} required/>
            <label className={styles.alarmTitle} htmlFor="alarmTime">Hora</label>
            <input className={styles.alarmInput} id="alarmTime" type="time"  value={alarmTime} onChange={ev => setAlarmTime(ev.target.value)} required/>
            <label className={styles.alarmTitle} htmlFor="repeat">Repetir a diario</label>    
            <select className={styles.alarmInput} id="repeat" name="repeat"  value={repeatMode} onChange={ev => setRepeatMode(ev.target.value)} required>
                <option value=""></option>
                <option value="YES">Sí</option>
                <option value="NO">No</option>
            </select>

            <button className={styles.alarmButton} type="submit" >Guardar</button>
            <button className={styles.alarmButton} type="button" onClick={onClose}>Cancelar</button>
        </form>      
    </>
  )
}

export default AlarmModal