@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1 || (
 echo Instala Node.js 24 LTS desde https://nodejs.org/ y vuelve a abrir este archivo.
 pause
 exit /b 1
)
echo Al iniciar por primera vez, guarda las dos claves que apareceran abajo.
echo Abre http://127.0.0.1:3041/ y deja esta ventana abierta.
node local.mjs
pause
