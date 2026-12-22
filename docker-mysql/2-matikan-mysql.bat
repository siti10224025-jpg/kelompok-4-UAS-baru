@echo off
cd /d "%~dp0"
docker compose stop
echo MySQL dimatikan. Data tetap tersimpan.
pause
