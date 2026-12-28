import {api} from "../../services/api"
import {useState} from 'react';
import styles from "../AuthComponents/styles/AuthFormStyles.module.css"

function SignUpForm(){

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    async function handleSubmit(event){
            event.preventDefault();

            setError("");
            setMessage("");
            setIsLoading(true);

            const form = event.currentTarget;
            const formData = new FormData(form);

            const userData = {
                first_name: formData.get("first_name").trim(),
                username: formData.get("username").trim(),
                email: formData.get("email"),
                password: formData.get("password"),
            };

            try {
                const response = await fetch(
                    api + "/auth/register/",
                    {
                        method:"POST",
                        headers: {
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify(userData),
                    }
                );

                if (response.status >= 500) {
                    throw new Error("El servidor de registro no está disponible. Espera unos segundos y vuelve a intentarlo.");
                }

                if(!response.ok){
                    const data = await response.json();
                    const labels = {first_name: "Nombre", email: "Correo", username: "Usuario", password: "Contraseña"};
                    const errorMessages = Object.entries(data)
                    .map(([field, errors]) => {
                        const messages = Array.isArray(errors)
                            ? errors.join(" ")
                            : String(errors);

                        if (/already exists|ya existe/i.test(messages)) {
                            if (field === "email") return "Este correo ya está registrado. Selecciona Ingresar.";
                            if (field === "username") return "Ese nombre de usuario ya está ocupado.";
                        }
                        return `${labels[field] || field}: ${messages}`;
                    })
                    .join(" ");

                    throw new Error(
                        errorMessages || "No se pudo crear la cuenta."
                    );
                }
                setMessage("Cuenta creada. Selecciona Ingresar para iniciar sesión.");
                form.reset();
            } catch(err){
                setError(
                        err instanceof Error && !(err instanceof TypeError) && !(err instanceof SyntaxError)
                        ? err.message
                        : "No se pudo conectar con el servidor. Comprueba que Django esté funcionando."
                );
            } finally {
                setIsLoading(false);
            }
        }

    
    return(
        
        <>
            <form 
                onSubmit={handleSubmit} 
                className={styles.form}
            >

                <h2 className={styles.title}>Crea tu cuenta</h2>
                <p className={styles.description}>Empieza a organizar tus tareas y mejorar tu enfoque.</p>
                <label htmlFor="firstNameSignUp" className={styles.label}>Nombre</label>
                <input id="firstNameSignUp" name="first_name" autoComplete="given-name"
                    placeholder="Juan Pablo" maxLength={150} required pattern={String.raw`.*\S.*`}
                    title="Escribe tu nombre"/>
                <label htmlFor="usernameSignUp" className={styles.label}>Nombre de usuario</label>
                <div className={styles.handle}>
                    <span aria-hidden="true">@</span>
                    <input id="usernameSignUp" name="username" autoComplete="username"
                        placeholder="juanpablo" maxLength={150} required aria-describedby="handleHint"
                        pattern={String.raw`[^@\s]+`} title="Escribe tu usuario sin espacios ni @"/>
                </div>
                <p id="handleHint" className={styles.hint}>Sin espacios. Agregamos el @ por ti.</p>
                <label className={styles.label} htmlFor="emailSignUp" >Ingresa tu correo electrónico</label>
                <input className={styles.input} id="emailSignUp" type="email" name="email" autoComplete="email" required />
                <label className={styles.label} htmlFor="passwordSignUp">Ingresa tu contraseña</label>
                <input  className={styles.input} id="passwordSignUp" type="password" name="password" autoComplete="new-password" minLength={8} required />
                {error && (
                    <p role='alert' className={styles.error}>
                        {error}
                    </p>
                )}
                {message && (
                    <p role='status' className={styles.success}>
                        {message}
                    </p>
                )}
                <button className={styles.submitButton} type="submit" disabled={isLoading}>
                    {isLoading ? "Creando cuenta..." : "Crear cuenta"}
                </button>
            </form>
        </>
    );
}

export default SignUpForm;