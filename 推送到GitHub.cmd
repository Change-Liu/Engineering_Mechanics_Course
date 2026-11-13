@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\site.ps1" push -Message "%*"
pause
