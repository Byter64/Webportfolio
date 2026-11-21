@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
 echo Bitte Node.js ab 22.23.4 installieren.
 pause
 exit /b 1
)
node scripts\setup.mjs
if errorlevel 1 (
 pause
 exit /b 1
)
call npm ci
if errorlevel 1 (
 echo Einrichtung fehlgeschlagen. Bei EPERM bitte alle Editor-, Vorschau- und Build-Fenster dieses Projekts mit Strg+C beenden und erneut versuchen.
 pause
 exit /b 1
)
pause
