@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Noutbuk agent

if not exist ".env" (
    echo [!] .env fayli topilmadi.
    echo     .env.example faylidan nusxa olib, nomini .env qiling va kalitlarni yozing.
    echo     Batafsil: README.md
    pause
    exit /b 1
)

if not exist "venv\Scripts\python.exe" (
    echo Birinchi ishga tushirish: kerakli kutubxonalar o'rnatilmoqda, 3-10 daqiqa kuting...
    py -3 -m venv venv 2>nul || python -m venv venv
    if not exist "venv\Scripts\python.exe" (
        echo [!] Python topilmadi. python.org saytidan Python 3.11 yoki yangisini o'rnating.
        echo     O'rnatishda "Add python.exe to PATH" belgisini qo'yishni unutmang.
        pause
        exit /b 1
    )
    venv\Scripts\python.exe -m pip install --upgrade pip
    venv\Scripts\python.exe -m pip install -r requirements.txt
    if errorlevel 1 (
        echo [!] Kutubxonalarni o'rnatishda xato. Internetni tekshirib, qayta urinib ko'ring.
        rmdir /s /q venv
        pause
        exit /b 1
    )
)

echo Agent ishga tushmoqda. Bu oynani yopsangiz, agent ham to'xtaydi.
venv\Scripts\python.exe bot.py
pause
