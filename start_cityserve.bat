@echo off
setlocal
cd /d "%~dp0"

if not exist ".venv\Scripts\python.exe" (
    echo CityServe virtual environment was not found.
    echo Create it with: python -m venv .venv
    pause
    exit /b 1
)

echo Checking database migrations...
".venv\Scripts\python.exe" manage.py migrate --noinput
if errorlevel 1 (
    echo Migration check failed. Read the error above.
    pause
    exit /b 1
)

echo Starting CityServe at http://127.0.0.1:8000/
".venv\Scripts\python.exe" manage.py runserver 127.0.0.1:8000

endlocal