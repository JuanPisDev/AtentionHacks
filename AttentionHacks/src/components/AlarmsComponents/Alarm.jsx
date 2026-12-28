import styles from "../AlarmsComponents/AlarmsStyles/Alarm.module.css"

function Alarm({name, time, repeat, due, isEditing, deleteAlarm }) {

 

  return (
    <>
        <div className={styles.alarm}>
            <h1 className={styles.alarmName}>{name}</h1>
            <h2 className={styles.alarmTime} >{time}</h2>
            <h3 className={styles.alarmRepeat}>{repeat === "YES" ? "Todos los días" : due < Date.now() ? "Finalizada" : new Date(due).toLocaleDateString("es-CO")}</h3>
            <div className={styles.alarmButtonsSection}>
            <button className={styles.editButton} onClick={isEditing} >Editar</button>
            <button className={styles.editButton} onClick={deleteAlarm}>Eliminar</button>
            </div>
        </div>      
    </>
  )
}

export default Alarm