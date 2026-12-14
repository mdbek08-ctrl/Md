@echo off
chcp 65001 >nul
del "%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\noutbuk-agent.bat" 2>nul
taskkill /f /im pythonw.exe >nul 2>nul
echo Avtostart o'chirildi va fondagi agent to'xtatildi.
pause
