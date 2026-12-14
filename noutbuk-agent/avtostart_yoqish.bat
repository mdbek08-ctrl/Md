@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist "venv\Scripts\pythonw.exe" (
    echo [!] Avval ishga_tushirish.bat ni bir marta ishga tushiring.
    pause
    exit /b 1
)
set "STARTUP=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup"
(
    echo @echo off
    echo cd /d "%~dp0"
    echo start "" "%~dp0venv\Scripts\pythonw.exe" "%~dp0bot.py"
) > "%STARTUP%\noutbuk-agent.bat"
echo Tayyor! Endi kompyuter yoqilganda agent o'zi, oynasiz ishga tushadi.
echo O'chirish uchun: avtostart_ochirish.bat
pause
