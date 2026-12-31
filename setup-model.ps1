$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
New-Item -ItemType Directory -Force models | Out-Null
curl.exe -fLsS --retry 2 https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q4_k_m.gguf -o models/qwen.part
if ($LASTEXITCODE -ne 0 -or (Get-FileHash models/qwen.part).Hash -ne '74A4DA8C9FDBCD15BD1F6D01D621410D31C6FC00986F5EB687824E7B93D7A9DB') {throw 'Model download failed verification'}
Move-Item -Force -LiteralPath models/qwen.part -Destination models/qwen.gguf
