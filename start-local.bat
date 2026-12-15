@echo off
REM Runs the portfolio on http://localhost:8000 (double-click this file)
cd /d "%~dp0"
where py >nul 2>nul && (start "" http://localhost:8000 & py -m http.server 8000 & goto :eof)
where python >nul 2>nul && (start "" http://localhost:8000 & python -m http.server 8000 & goto :eof)
where npx >nul 2>nul && (start "" http://localhost:8000 & npx --yes http-server -p 8000 -c-1 & goto :eof)
echo Python or Node.js not found. Install Python from https://www.python.org/downloads/ and try again.
pause
