@echo off
title Backend Konseling (jangan ditutup)
cd /d "%~dp0backend"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js belum terpasang. Unduh versi LTS di https://nodejs.org lalu jalankan file ini lagi.
  pause
  exit /b
)

if not exist .env copy .env.example .env >nul
if not exist node_modules (
  echo Pemasangan pertama, mohon tunggu...
  call npm install
)

echo.
echo Pastikan MySQL (Docker) sudah menyala: folder docker-mysql, file 1-nyalakan-mysql.bat
echo Biarkan jendela ini terbuka selama website dipakai.
echo.
call npm run dev
pause

