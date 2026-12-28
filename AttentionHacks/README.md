# AttentionHacks

Interfaz React y Vite para gestionar tareas, sesiones Pomodoro, respiración guiada y alarmas.

## Desarrollo

Usa Node.js 24 y pnpm 10 desde esta carpeta.

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

Con PostgreSQL activo y el entorno de Django configurado, Vite inicia Django en el puerto 8000 si está libre. Usa VITE_AUTO_DJANGO=false en .env.local para administrarlo por separado. Abre http://localhost:5173. Para cambiar el servidor crea un archivo .env.local con `VITE_API_URL=http://127.0.0.1:8000/api` y ajusta el origen permitido en Django.

## Datos y sesiones

Kanban guarda las listas por cuenta en Django. En un tablero vacío puedes importar las listas antiguas de este navegador. La sesión se guarda en la pestaña. Las alarmas y preferencias locales se comparten en el navegador y las alarmas requieren que la aplicación siga abierta con sesión iniciada. El navegador puede limitar la reproducción de audio en segundo plano.

## Validación

Ejecuta `pnpm build`, `pnpm lint` y `node --test api.test.js`. Desde backend, ejecuta `.venv\Scripts\python.exe manage.py test kanban` con una base de pruebas disponible.
