@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\site.ps1" preview
if errorlevel 1 pause
