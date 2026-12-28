import {useOutletContext} from "react-router-dom"
import { useEffect, useState } from "react";
import styles from "../MeditationComponents/styles/RhythmModalStyles.module.css"

function RhythmModal({rhythm, rhythmTime, setRhythmTime, usingRhythm, setUsingRhythm, onClose}){

    const {record} = useOutletContext()
    function handleStartMeditation(){
        setRemainingTime(rhythmTime * 60);
        setCurrentPhase("inhale");
        setPhaseTime(rhythm.inhale);
        setUsingRhythm("meditating");
        setStartBreathing(false);

    }

    function getPhaseDuration(phase){
        if(phase === "inhale"){
            return rhythm.inhale;
        }
        if(phase === "holdIn"){
            return rhythm.holdIn;
        }
        if (phase === "exhale"){
            return rhythm.exhale;
        }
        if (phase === "holdOut"){
            return rhythm.holdOut;
        }
    }

    function getBreatheScale(){
     
        if (currentPhase === "inhale"){
            return "scale(1.5)"
        }
        
        if (currentPhase === "exhale"){
            return "scale(1)"
        }
        if (currentPhase === "holdIn"){
            return "scale(1.5)"
        }
        if (currentPhase === "holdOut")
            return "scale(1)"   
    }

    function getPhaseName(){
        if (currentPhase === "inhale"){
            return "INHALA"
        }
        if (currentPhase === "holdIn"){
            return "MANTÉN";
        }
        if (currentPhase === "exhale"){
            return "EXHALA";
        }
        if (currentPhase === "holdOut"){
            return "MANTÉN";
        }
        return 0;
    }

    function getNextValidPhase(phase){
        let nextIndex = (phases.indexOf(phase) + 1) % phases.length;
        let nextPhase = phases[nextIndex];

        while (getPhaseDuration(nextPhase) === 0){
            nextIndex = (nextIndex + 1) % phases.length;
            nextPhase = phases[nextIndex];
        }

        return nextPhase;
    }
    
    function handleStopMeditation(){
        onClose();
        setRemainingTime(0);
        setPhaseTime(0);
    }

    

    const [remainingTime, setRemainingTime] = useState(0);
    const [currentPhase, setCurrentPhase] = useState("inhale");
    const [phaseTime, setPhaseTime] = useState(0);
    const minutes = Math.floor(remainingTime / 60);
    const seconds = remainingTime % 60;
    const phases = ["inhale", "holdIn", "exhale", "holdOut"];
    const [startBreathing, setStartBreathing] = useState(false);

    useEffect(() => {
        if(usingRhythm !== "meditating") return;

        const timeout = setTimeout(() => {
            setStartBreathing(true);
        }, 100)

        return () => clearTimeout(timeout);
    },[usingRhythm]);

    useEffect(() => {
        if (usingRhythm !== "meditating") return;

        const interval = setInterval(() => {
            setRemainingTime(prevTime => {
                if (prevTime <= 1){
                    return 0;
                }
                return prevTime -1;
            });

        setPhaseTime(prevPhaseTime => {
        if (prevPhaseTime <= 1) {

            const newPhase = getNextValidPhase(currentPhase);

            setCurrentPhase(newPhase);
            return getPhaseDuration(newPhase);
        }

        return prevPhaseTime - 1 ;
    })

        }, 1000);

        return () => clearInterval(interval);
    }, [usingRhythm, currentPhase, rhythm]);

    useEffect(() => {
        if (usingRhythm === "meditating" && remainingTime === 0){
            record("meditation",rhythmTime);
            setUsingRhythm("finished");
        }
    },[remainingTime, usingRhythm, setUsingRhythm]);


    return(
        <>
            {usingRhythm === "setTime" && (
                    <div className={styles.modalOverlay}>
                        <form className={styles.rhythmModal} 
                        
                        onSubmit={(ev)=>{
                            ev.preventDefault();
                            handleStartMeditation();
                            
                        }}>
                            <h2 className={styles.modalTitle}>Preparar tu Meditación</h2>
                            <label className={styles.modalLabel} htmlFor="meditationTime">¿Cuanto tiempo quieres meditar?</label>
                            <input 
                            id="meditationTime"
                            className={styles.modalInput}
                            type="number" 
                            min="1" max="1440" 
                            value={rhythmTime}
                            onChange={ev =>{ 
                                const value = ev.target.value;
                                setRhythmTime( value === "" ? "" : Number(value))}} 
                                required
                            />
                            <button 
                            type="submit"
                            className={styles.modalButton}
                            >
                                Empezar
                            </button>
                            <button className={styles.modalButton} type="button" onClick={onClose}>Cancelar</button>
                        </form>
                    </div>
                )}
                {usingRhythm === "meditating" && (
                <div className={styles.modalOverlay}>
                    <div className={styles.rhythmModal}>
                        <h2 className={styles.meditationTitle}>{rhythm.rhythmTitle}</h2>
                        <div 
                            className={styles.breatheCircle}
                            style={{
                                transform:  startBreathing 
                                ? getBreatheScale()
                                : "scale(1)",
                                transitionDuration: `${getPhaseDuration(currentPhase)}s`
                            }}
                        >
                        </div>
                        <h3 className={styles.phaseName}>{getPhaseName()}</h3>
                        <p className={styles.phaseTime}>{phaseTime}</p>
                        <div className={styles.remainingTime}>
                            {String(minutes).padStart(2,"0")}:
                            {String(seconds).padStart(2,"0")}
                        </div>
                        <button
                            type="button"
                            className={styles.modalButton}
                            onClick={handleStopMeditation}
                        >
                            Salir
                        </button>
                    </div>
                </div>
                )}
                {usingRhythm === "finished" && (
                    <div className={styles.modalOverlay}>
                        <div className={styles.rhythmModal}>
                            <h2 className={styles.meditationTitle} >Sesión Terminada</h2>
                            <p className={styles.finishedText}>Has completado tu meditación ¡Bien hecho!</p>
                            <button className={styles.modalButton} type="button" onClick={onClose}>
                                Cerrar
                            </button>
                        </div>
                    </div>
                )}
        </>
    )

}

export default RhythmModal