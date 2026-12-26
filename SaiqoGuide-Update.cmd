@echo off
setlocal
cd /d "%~dp0"
cscript.exe //nologo "%~dp0Quellcode\Update.js" %*
set "RESULT=%ERRORLEVEL%"
echo.
pause
exit /b %RESULT%
