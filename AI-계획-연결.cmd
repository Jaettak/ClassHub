@echo off
cd /d "%~dp0"
node bridge\classhub-bridge.cjs start
if errorlevel 1 pause
