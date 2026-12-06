@echo off
chcp 65001 >nul
:: AHBI_SERVICE_MANAGER - ONE-CLICK RELEASE BUILD SCRIPT
:: Extracts latest PATCH_NOTES version, syncs SSoT, compiles C++ + Web + Unpacked Multi-File NSIS Installer.

setlocal enabledelayedexpansion
cd /d "%~dp0"

title AhBi_Service_Manager - Automated Release Builder
color 0A

echo =======================================================================
echo        AHBI_SERVICE_MANAGER - AUTOMATED ONE-CLICK RELEASE BUILDER
echo =======================================================================
echo [*] Working Directory: %CD%
echo [*] Local Time: %date% %time%
echo =======================================================================

where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is required to run the automated release pipeline.
    goto RELEASE_ERROR_PAUSE
)

set "PATCH_VERSION="
for /f "tokens=*" %%V in ('node -e "try { const fs=require('fs'); const txt=fs.readFileSync('docs/PATCH_NOTES.md','utf8'); const m=txt.match(/v\d+\.\d+\.\d+/i); console.log(m ? m[0] : 'v1.1.1'); } catch(e) { console.log('v1.1.1'); }"') do set "PATCH_VERSION=%%V"
if not defined PATCH_VERSION set "PATCH_VERSION=v1.1.1"

set "CLEAN_VERSION=!PATCH_VERSION!"
if /I "!CLEAN_VERSION:~0,1!"=="v" set "CLEAN_VERSION=!CLEAN_VERSION:~1!"

echo [*] Target Release Version: !PATCH_VERSION!
node scripts/sync_version.js "!CLEAN_VERSION!"

set "BUILD_CALLER=MASTER"

echo.
echo [*] [1/3] Compiling Native C++ SCM Sidecar...
call build_cpp.bat
if %ERRORLEVEL% NEQ 0 goto RELEASE_ERROR_PAUSE

echo.
echo [*] [2/3] Verifying TypeScript & Building Vite Frontend...
call build_web.bat
if %ERRORLEVEL% NEQ 0 goto RELEASE_ERROR_PAUSE

echo.
echo [*] [3/3] Packaging Windows Setup Installer...
call build_installer.bat
if %ERRORLEVEL% NEQ 0 goto RELEASE_ERROR_PAUSE

echo.
echo =======================================================================
echo [BUILD COMPLETE] Release packaging finished for !PATCH_VERSION!!
echo     📁 release\
echo     ├── 📁 installer\AhBi_Service_Manager-Setup-!PATCH_VERSION!.exe
echo     ├── 📁 bin\ahbiyout_core.exe
echo     └── 📁 web\
echo =======================================================================
start "" explorer.exe release
pause
exit /b 0

:RELEASE_ERROR_PAUSE
echo.
echo =======================================================================
echo [CRITICAL ERROR] The release build pipeline encountered an issue.
echo =======================================================================
pause
exit /b 1
