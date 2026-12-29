import { defineConfig, loadEnv, type Plugin } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const backend = fileURLToPath(new URL('../backend/', import.meta.url))
const target = 'http://127.0.0.1:8000'
const probe = target + '/api/auth/register/'
// La configuración se vuelve a importar cuando Vite se reinicia.
const lifecycle = globalThis as typeof globalThis & { djangoStopping?: Promise<void> }

function localDjango(): Plugin {
  return {
    name: 'attentionhacks-local-django',
    async configureServer(server) {
      await lifecycle.djangoStopping
      try {
        const response = await fetch(probe, {
          method: 'OPTIONS', signal: AbortSignal.timeout(2500),
        })
        if (!response.ok) server.config.logger.warn('Comprueba el servicio en el puerto 8000.')
        return
      } catch {
        // El servidor local aún no está disponible.
      }
      const python = resolve(backend, process.platform === 'win32'
        ? '.venv/Scripts/python.exe' : '.venv/bin/python')
      const child = spawn(existsSync(python) ? python : 'python',
        ['manage.py', 'runserver', '127.0.0.1:8000', '--noreload'],
        { cwd: backend, stdio: 'inherit', windowsHide: true })
      const stop = () => {
        if (child.exitCode !== null || child.killed) return
        lifecycle.djangoStopping = new Promise<void>(resolve => {
          child.once('exit', () => resolve())
          setTimeout(resolve, 2000).unref()
        })
        child.kill()
      }
      child.on('error', error => server.config.logger.error(error.message))
      child.on('exit', code => {
        if (code && !child.killed) server.config.logger.error('Django no pudo iniciarse. Revisa la configuración del backend.')
        process.off('exit', stop)
      })
      server.httpServer?.once('close', stop)
      process.once('exit', stop)
    },
  }
}

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd())
  return {
    server: { proxy: { '/api': {target, changeOrigin: true} } },
    plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] }),
      !env.VITE_API_URL && env.VITE_AUTO_DJANGO !== 'false' && localDjango(),
    ],
  }
})
