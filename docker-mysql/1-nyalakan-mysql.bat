@echo off
cd /d "%~dp0"
docker info >nul 2>nul
if errorlevel 1 (
  echo Docker belum menyala. Buka aplikasi Docker Desktop, tunggu sampai statusnya "running", lalu jalankan file ini lagi.
  pause
  exit /b
)
echo Menyalakan MySQL... (pertama kali agak lama karena mengunduh image)
docker compose up -d
echo.
echo Selesai. MySQL siap di localhost:3306 (tunggu sekitar 30 detik pada start pertama).
echo phpMyAdmin (opsional): http://localhost:8080
pause
