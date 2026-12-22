@echo off
cd /d "%~dp0"
docker info >nul 2>nul
if errorlevel 1 (
  echo Docker belum menyala. Buka aplikasi Docker Desktop, tunggu sampai statusnya "running", lalu jalankan file ini lagi.
  pause
  exit /b
)
echo PERINGATAN: semua data (pasien, pemesanan, dll) akan DIHAPUS dan database kembali ke data awal.
set /p yakin=Ketik YA lalu Enter untuk lanjut: 
if /i not "%yakin%"=="YA" exit /b
docker compose down -v
docker compose up -d
echo Database dikembalikan ke data awal. Restart backend (mulai-backend.bat).
pause
