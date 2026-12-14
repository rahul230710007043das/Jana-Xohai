@echo off
setlocal
cd /d "%~dp0frontend" || goto failed
if exist "node_modules\.bin\expo.cmd" goto start
call npm.cmd ci || goto failed
:start
call npm.cmd run go
if errorlevel 1 goto failed
exit /b 0
:failed
echo Expo startup failed. Review the error above.
pause
exit /b 1
