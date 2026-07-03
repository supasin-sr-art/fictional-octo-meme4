@echo off
setlocal
cd /d "%~dp0"
set "PORT=8765"
set "URL=http://127.0.0.1:%PORT%"

where py >nul 2>nul
if %errorlevel%==0 (
  start "BLACKWOLF Local Web" cmd /k "cd /d ""%~dp0"" && py -m http.server %PORT% --bind 127.0.0.1"
  timeout /t 2 /nobreak >nul
  start "" "%URL%"
  exit /b 0
)

where python >nul 2>nul
if %errorlevel%==0 (
  start "BLACKWOLF Local Web" cmd /k "cd /d ""%~dp0"" && python -m http.server %PORT% --bind 127.0.0.1"
  timeout /t 2 /nobreak >nul
  start "" "%URL%"
  exit /b 0
)

echo.
echo ไม่พบ Python จึงเปิด index.html โดยตรง
echo หมายเหตุ: Background Worker และ Run History อาจถูก Browser จำกัดเมื่อเปิดแบบ file://
echo แนะนำให้ใช้งานผ่าน GitHub Pages หรือให้ IT ติดตั้ง Python 3
pause
start "" index.html
