@echo off
cd /d "%~dp0"
echo ClassHub local app: http://localhost:8765/
echo Keep this window open while testing.
python -m http.server 8765 --bind 127.0.0.1
if errorlevel 1 pause
