@echo off
REM ==================================================================
REM  App-sinhton - Mo tuong lua Windows cho may chu LAN (cong 8765)
REM  Bam dup, chon "Yes" khi Windows hoi quyen Admin.
REM  Go bo: mo-tuong-lua.bat -Remove
REM ==================================================================
setlocal
cd /d "%~dp0"
set "PS1=packages\vision-harness\windows\allow-firewall.ps1"
if not exist "%PS1%" (
  echo [LOI] Khong thay %PS1%
  pause
  exit /b 1
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0%PS1%" %*
exit /b 0
