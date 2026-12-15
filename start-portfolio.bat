@echo off
title Karan Singh — Portfolio Server
cd /d "%~dp0"

echo ================================================
echo   Starting Karan Singh Portfolio Preview Server
echo   URL: http://localhost:8765
echo   Press Ctrl+C to stop the server
echo ================================================
echo.

where python >nul 2>&1
if %errorlevel%==0 (
    start "" http://localhost:8765
    python -m http.server 8765
    goto :eof
)

where py >nul 2>&1
if %errorlevel%==0 (
    start "" http://localhost:8765
    py -m http.server 8765
    goto :eof
)

echo Python was not found on your PATH.
echo You can also open the portfolio via XAMPP at: http://localhost/projects/portfolio/
pause
