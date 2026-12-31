@echo off
cd /d "%~dp0"
node -e "fetch('http://127.0.0.1:4870/agent-manifest.json').then(r=>r.json()).then(j=>process.exit(j.brand==='ExceptionOS'?0:1)).catch(()=>process.exit(1))"
if not errorlevel 1 (
 echo Already running. Open http://127.0.0.1:4870/
 pause
 exit /b
)
if not exist node_modules\node-llama-cpp call npm ci --ignore-scripts --no-audit --no-fund
if not exist models\qwen.gguf echo Run setup-model.ps1 before using the assistant. The guided demo also works offline.
node server.js
pause
