import { spawn } from 'node:child_process'

const root = process.cwd()
const python = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3')
const api = spawn(python, ['-m', 'uvicorn', 'backend.main:app', '--host', '127.0.0.1', '--port', '8000'], { cwd: root, stdio: 'inherit' })
let web
let stopping = false

function stop(code = 0) {
  if (stopping) return
  stopping = true
  if (web && !web.killed) web.kill()
  if (!api.killed) api.kill()
  process.exitCode = code
}

api.on('error', error => { console.error(`Could not start FastAPI: ${error.message}\nInstall backend requirements with: python -m pip install -r backend/requirements.txt`); stop(1) })
api.on('exit', code => { if (!stopping) { console.error(`FastAPI exited (${code ?? 'unknown'}).`); stop(code || 1) } })
process.on('SIGINT', () => stop(0))
process.on('SIGTERM', () => stop(0))

for (let attempt = 0; attempt < 60; attempt += 1) {
  if (stopping) process.exit(1)
  try {
    const response = await fetch('http://127.0.0.1:8000/api/health')
    if (response.ok) break
  } catch { /* Wait for Uvicorn to become ready. */ }
  if (attempt === 59) { console.error('FastAPI did not become ready on port 8000.'); stop(1) }
  await new Promise(resolve => setTimeout(resolve, 500))
}

web = spawn(process.execPath, ['node_modules/vite/bin/vite.js'], { cwd: root, stdio: 'inherit' })
web.on('error', error => { console.error(`Could not start Vite: ${error.message}`); stop(1) })
web.on('exit', code => { if (!stopping) stop(code || 0) })
