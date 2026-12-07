@echo off
chcp 65001 >nul
:: AHBI_SERVICE_MANAGER - INTERACTIVE WINDOWS BUILD LAUNCHER

setlocal enabledelayedexpansion
cd /d "%~dp0"

title AhBi_Service_Manager - Automated Build Suite
color 0B

echo =======================================================================
echo            AHBI_SERVICE_MANAGER - AUTOMATED BUILD SUITE
echo =======================================================================
echo [*] Local Time: %date% %time%

set "PATCH_VERSION=v1.2.5"
where node >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    for /f "tokens=*" %%V in ('node -e "try { const fs=require('fs'); const txt=fs.readFileSync('docs/PATCH_NOTES.md','utf8'); const m=txt.match(/v\d+\.\d+\.\d+/i); console.log(m ? m[0] : 'v1.2.5'); } catch(e) { console.log('v1.2.5'); }"') do set "PATCH_VERSION=%%V"
    set "CLEAN_VERSION=!PATCH_VERSION!"
    if /I "!CLEAN_VERSION:~0,1!"=="v" set "CLEAN_VERSION=!CLEAN_VERSION:~1!"
    node scripts/sync_version.js "!CLEAN_VERSION!" >nul
)

echo [*] Active SSoT Version: !PATCH_VERSION!
echo =======================================================================

:MENU
echo.
echo =======================================================================
echo            AHBI_SERVICE_MANAGER - BUILD TARGET SELECTOR
echo =======================================================================
echo  [1] Build Windows Setup Installer (build_installer.bat)
echo      - Outputs release\installer\AhBi_Service_Manager-Setup-!PATCH_VERSION!.exe
echo.
echo  [2] Build Windows Portable Single EXE (build_portable.bat)
echo      - Outputs release\portable\AhBi_Service_Manager-Portable-!PATCH_VERSION!.exe
echo.
echo  [3] Build Tauri Portable Executable (build_tauri_modules.bat)
echo      - Outputs release\tauri\AhBi_Service_Manager-Tauri-Portable-!PATCH_VERSION!.exe
echo.
echo  [4] Build C++ Native SCM Engine Sidecar (build_cpp.bat)
echo      - Outputs bin\ahbiyout_core.exe
echo.
echo  [5] Build React / Vite Frontend Assets (build_web.bat)
echo      - Runs TypeScript lint check and builds dist\
echo.
echo  [6] Build All Artifacts (build_all.bat)
echo      - C++ -> Web -> Portable EXE -> Tauri (if installed) -> Setup Installer
echo.
echo  [7] One-Click Release Build (build_release.bat)
echo      - C++ -> Web -> Portable -> Tauri (optional) -> NSIS Installer Release
echo.
echo  [8] Repair Package Dependencies (repair_dependency_sync.bat)
echo.
echo  [9] Exit Build Suite
echo =======================================================================
set "TARGET_CHOICE="
set /p TARGET_CHOICE="Enter selection [1-9]: "

if "!TARGET_CHOICE!"=="1" (
    set "BUILD_CALLER=MASTER"
    call build_installer.bat
    set "BUILD_CALLER="
    pause
    goto MENU
)
if "!TARGET_CHOICE!"=="2" (
    set "BUILD_CALLER=MASTER"
    call build_portable.bat
    set "BUILD_CALLER="
    pause
    goto MENU
)
if "!TARGET_CHOICE!"=="3" (
    set "BUILD_CALLER=MASTER"
    call build_tauri_modules.bat
    set "BUILD_CALLER="
    pause
    goto MENU
)
if "!TARGET_CHOICE!"=="4" (
    set "BUILD_CALLER=MASTER"
    call build_cpp.bat
    set "BUILD_CALLER="
    pause
    goto MENU
)
if "!TARGET_CHOICE!"=="5" (
    set "BUILD_CALLER=MASTER"
    call build_web.bat
    set "BUILD_CALLER="
    pause
    goto MENU
)
if "!TARGET_CHOICE!"=="6" (
    call build_all.bat
    goto MENU
)
if "!TARGET_CHOICE!"=="7" (
    call build_release.bat
    goto MENU
)
if "!TARGET_CHOICE!"=="8" (
    call repair_dependency_sync.bat
    goto MENU
)
if "!TARGET_CHOICE!"=="9" goto END

echo [INVALID] Please enter a number from 1 to 9.
goto MENU

:END
echo.
echo [*] Exiting Automated Build Suite.
exit /b 0
