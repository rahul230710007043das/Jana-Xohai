@echo off
setlocal
cd /d "%~dp0backend" || goto failed
if exist ".venv\Scripts\python.exe" goto deps
py -3.12 -m venv .venv || goto failed
:deps
".venv\Scripts\python.exe" -m pip install -r requirements.txt || goto failed
if exist "models\neod_pothole.tflite" ".venv\Scripts\python.exe" -m pip install -r requirements-detector.txt
if errorlevel 1 goto failed
".venv\Scripts\python.exe" -m uvicorn app.main:app --host 0.0.0.0 --port 8000
if errorlevel 1 goto failed
exit /b 0
:failed
echo API startup failed. Review the error above.
pause
exit /b 1
