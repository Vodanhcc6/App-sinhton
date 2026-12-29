@echo off
REM ==================================================================
REM  App-sinhton - May chu LAN Tier-2 cho Windows (chi can Python)
REM  Bam dup file nay. Khong can Node / npm / WSL / bash.
REM ==================================================================
setlocal
chcp 65001 >nul
cd /d "%~dp0"
set "PYTHONUTF8=1"
set "PYTHONIOENCODING=utf-8"
set "LAUNCHER=packages\vision-harness\python\start_lan_server.py"

if not exist "%LAUNCHER%" (
  echo [LOI] Khong thay %LAUNCHER%
  echo Hay giai nen DAY DU file ZIP roi bam dup lai start-lan-server.bat
  pause
  exit /b 1
)

set "PYCMD="
py -3 -c "import sys" >nul 2>nul && set "PYCMD=py -3"
if not defined PYCMD (
  python -c "import sys" >nul 2>nul && set "PYCMD=python"
)
if not defined PYCMD goto :nopython

%PYCMD% "%LAUNCHER%" %*
set "EXITCODE=%errorlevel%"
echo.
echo May chu da dung (ma thoat %EXITCODE%). Nhan phim bat ky de dong cua so.
pause >nul
exit /b %EXITCODE%

:nopython
echo.
echo [LOI] May nay chua cai Python.
echo  1. Mo https://www.python.org/downloads/windows/
echo  2. Tai "Windows installer (64-bit)" cua Python 3.12
echo  3. Khi cai: TICK o "Add python.exe to PATH" roi bam Install Now
echo  4. Cai xong, bam dup lai file start-lan-server.bat nay
echo.
start "" "https://www.python.org/downloads/windows/"
pause
exit /b 1
