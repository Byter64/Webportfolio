@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
 echo Bitte Node.js ab 22.23.4 installieren.
 pause
 exit /b 1
)
call npm run preview
if errorlevel 1 (
 echo Vorgang fehlgeschlagen. Siehe Meldung oben.
 pause
 exit /b 1
)
pause
