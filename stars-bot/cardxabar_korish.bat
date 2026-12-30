@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist venv\Scripts\python.exe (
  echo Birinchi ishga tushirish: kutubxonalar o'rnatilmoqda, biroz kuting...
  python -m venv venv
  if errorlevel 1 (
    echo Python topilmadi. README.txt dagi 1-qadamni bajaring.
    pause
    exit /b
  )
  venv\Scripts\python -m pip install -r requirements.txt
)
if not exist .env (
  echo .env fayli yo'q. README.txt dagi 4-qadamni bajaring.
  pause
  exit /b
)
venv\Scripts\python cardxabar_korish.py
pause
