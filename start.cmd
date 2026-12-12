@echo off
cd /d "%~dp0"
set "PY=%LocalAppData%\Programs\Python\Python312\python.exe"
if not exist "%PY%" set "PY=python"
start "" http://127.0.0.1:8766/
"%PY%" server.py
pause
