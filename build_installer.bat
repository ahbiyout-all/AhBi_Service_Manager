@echo off
chcp 65001 >nul
:: AHBI_SERVICE_MANAGER - WINDOWS UNPACKED MULTI-FILE NSIS SETUP BUILD PIPELINE
:: Part 4: Electron NSIS Setup Packaging (Installer-Only, Zero Portable)

setlocal enabledelayedexpansion
cd /d "%~dp0"

title AhBi_Service_Manager - Windows Installer Packager
color 0D

echo =======================================================================
echo          [PART 4] WINDOWS INSTALLER (SETUP EXE) BUILD PIPELINE
echo =======================================================================
echo [*] Working Directory: %CD%
echo =======================================================================

where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is required for installer packaging.
    goto INSTALLER_ERROR_EXIT
)

set "PATCH_VERSION="
for /f "tokens=*" %%V in ('node -e "try { const fs=require('fs'); const txt=fs.readFileSync('docs/PATCH_NOTES.md','utf8'); const m=txt.match(/v\d+\.\d+\.\d+/i); console.log(m ? m[0] : 'v1.1.1'); } catch(e) { console.log('v1.1.1'); }"') do set "PATCH_VERSION=%%V"
if not defined PATCH_VERSION set "PATCH_VERSION=v1.1.1"

set "CLEAN_VERSION=!PATCH_VERSION!"
if /I "!CLEAN_VERSION:~0,1!"=="v" set "CLEAN_VERSION=!CLEAN_VERSION:~1!"

echo [*] Target Version: !PATCH_VERSION! (!CLEAN_VERSION!)
node scripts/sync_version.js "!CLEAN_VERSION!"

:: Ensure native C++ sidecar exists in bin\ before extraFiles packaging
if not exist "bin\ahbiyout_core.exe" (
    set "PREV_CALLER=%BUILD_CALLER%"
    set "BUILD_CALLER=MASTER"
    call build_cpp.bat
    set "BUILD_CALLER=!PREV_CALLER!"
)

if not exist "release" mkdir "release"
if not exist "release\installer" mkdir "release\installer"
if not exist "release\bin" mkdir "release\bin"
if exist "bin\ahbiyout_core.exe" copy /Y "bin\ahbiyout_core.exe" "release\bin\ahbiyout_core.exe" >nul

echo.
echo [*] Running electron-builder (Unpacked Multi-File NSIS Setup)...
call npm run electron:build
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] electron-builder failed to generate installer.
    goto INSTALLER_ERROR_EXIT
)

if exist "release\AhBi_Service_Manager-Setup-!PATCH_VERSION!.exe" (
    move /Y "release\AhBi_Service_Manager-Setup-!PATCH_VERSION!.exe" "release\installer\AhBi_Service_Manager-Setup-!PATCH_VERSION!.exe" >nul
) else if exist "release\AhBi_Service_Manager-Setup-!CLEAN_VERSION!.exe" (
    move /Y "release\AhBi_Service_Manager-Setup-!CLEAN_VERSION!.exe" "release\installer\AhBi_Service_Manager-Setup-!PATCH_VERSION!.exe" >nul
) else if exist "release\AhBi_Service_Manager-Setup.exe" (
    move /Y "release\AhBi_Service_Manager-Setup.exe" "release\installer\AhBi_Service_Manager-Setup-!PATCH_VERSION!.exe" >nul
)

:: Clean temporary/loose executables from release\ root
for %%F in (release\*.exe) do del /F /Q "%%F" >nul 2>&1
if exist "release\win-unpacked" rd /S /Q "release\win-unpacked" >nul 2>&1

if not exist "release\installer\AhBi_Service_Manager-Setup-!PATCH_VERSION!.exe" (
    echo [ERROR] Expected setup executable was not found in release\installer\.
    goto INSTALLER_ERROR_EXIT
)

echo.
echo =======================================================================
echo [SUCCESS] [PART 4] Installer Packaging Completed!
echo     └── release\installer\AhBi_Service_Manager-Setup-!PATCH_VERSION!.exe
echo =======================================================================
if "%BUILD_CALLER%"=="MASTER" exit /b 0
pause
exit /b 0

:INSTALLER_ERROR_EXIT
echo.
echo =======================================================================
echo [ERROR] [PART 4] Installer build encountered an error.
echo =======================================================================
if "%BUILD_CALLER%"=="MASTER" exit /b 1
pause
exit /b 1
