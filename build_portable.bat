@echo off
chcp 65001 >nul
:: AHBI_SERVICE_MANAGER - WINDOWS PORTABLE EXECUTABLE BUILD PIPELINE
:: Builds standalone single-file Electron Portable EXE into release\portable\

setlocal enabledelayedexpansion
cd /d "%~dp0"

title AhBi_Service_Manager - Windows Portable Packager
color 0B

echo =======================================================================
echo          AHBI_SERVICE_MANAGER - WINDOWS PORTABLE EXE BUILDER
echo =======================================================================
echo [*] Working Directory: %CD%
echo =======================================================================

where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is required for portable packaging.
    goto PORTABLE_ERROR_EXIT
)

set "PATCH_VERSION="
for /f "tokens=*" %%V in ('node -e "try { const fs=require('fs'); const txt=fs.readFileSync('docs/PATCH_NOTES.md','utf8'); const m=txt.match(/v\d+\.\d+\.\d+/i); console.log(m ? m[0] : 'v1.2.0'); } catch(e) { console.log('v1.2.0'); }"') do set "PATCH_VERSION=%%V"
if not defined PATCH_VERSION set "PATCH_VERSION=v1.2.0"

set "CLEAN_VERSION=!PATCH_VERSION!"
if /I "!CLEAN_VERSION:~0,1!"=="v" set "CLEAN_VERSION=!CLEAN_VERSION:~1!"

echo [*] Target Version: !PATCH_VERSION! (!CLEAN_VERSION!)
node scripts/sync_version.js "!CLEAN_VERSION!"

:: Ensure native C++ sidecar exists in bin\ before portable packaging
if not exist "bin\ahbiyout_core.exe" (
    set "PREV_CALLER=%BUILD_CALLER%"
    set "BUILD_CALLER=MASTER"
    call build_cpp.bat
    set "BUILD_CALLER=!PREV_CALLER!"
)

if not exist "release" mkdir "release"
if not exist "release\portable" mkdir "release\portable"
if not exist "release\bin" mkdir "release\bin"
if exist "bin\ahbiyout_core.exe" copy /Y "bin\ahbiyout_core.exe" "release\bin\ahbiyout_core.exe" >nul

echo.
echo [*] Running electron-builder (Single-File Portable EXE)...
call npm run electron:portable
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] electron-builder failed to generate portable executable.
    goto PORTABLE_ERROR_EXIT
)

if exist "release\AhBi_Service_Manager-Portable-!PATCH_VERSION!.exe" (
    move /Y "release\AhBi_Service_Manager-Portable-!PATCH_VERSION!.exe" "release\portable\AhBi_Service_Manager-Portable-!PATCH_VERSION!.exe" >nul
) else if exist "release\AhBi_Service_Manager-Portable-!CLEAN_VERSION!.exe" (
    move /Y "release\AhBi_Service_Manager-Portable-!CLEAN_VERSION!.exe" "release\portable\AhBi_Service_Manager-Portable-!PATCH_VERSION!.exe" >nul
) else (
    for %%F in (release\*Portable*.exe) do (
        move /Y "%%F" "release\portable\AhBi_Service_Manager-Portable-!PATCH_VERSION!.exe" >nul
    )
)

:: Clean temporary/loose artifacts from release\ root
for %%F in (release\*.exe) do del /F /Q "%%F" >nul 2>&1
if exist "release\win-unpacked" rd /S /Q "release\win-unpacked" >nul 2>&1

if not exist "release\portable\AhBi_Service_Manager-Portable-!PATCH_VERSION!.exe" (
    echo [ERROR] Expected portable executable was not found in release\portable\.
    goto PORTABLE_ERROR_EXIT
)

echo.
echo =======================================================================
echo [SUCCESS] Portable Packaging Completed!
echo     └── release\portable\AhBi_Service_Manager-Portable-!PATCH_VERSION!.exe
echo =======================================================================
if "%BUILD_CALLER%"=="MASTER" exit /b 0
start "" explorer.exe "release\portable"
pause
exit /b 0

:PORTABLE_ERROR_EXIT
echo.
echo =======================================================================
echo [ERROR] Portable build encountered an error.
echo =======================================================================
if "%BUILD_CALLER%"=="MASTER" exit /b 1
pause
exit /b 1
