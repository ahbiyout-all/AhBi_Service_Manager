@echo off
chcp 65001 >nul
:: AHBI_SERVICE_MANAGER - TAURI STANDALONE EXECUTABLE BUILD PIPELINE
:: Builds ultra-lightweight Tauri standalone AhBi_Service_Manager.exe into release\standalone\

setlocal enabledelayedexpansion
cd /d "%~dp0"

title AhBi_Service_Manager - Tauri Standalone Builder
color 0E

echo =======================================================================
echo         AHBI_SERVICE_MANAGER - TAURI STANDALONE BUILD PIPELINE
echo =======================================================================
echo [*] Working Directory: %CD%
echo [*] Local Time: %date% %time%
echo =======================================================================

taskkill /F /IM cargo.exe 2>nul
taskkill /F /IM rustc.exe 2>nul

if exist "%USERPROFILE%\.cargo\bin\cargo.exe" set "PATH=%USERPROFILE%\.cargo\bin;!PATH!"
if defined CARGO_HOME if exist "%CARGO_HOME%\bin\cargo.exe" set "PATH=%CARGO_HOME%\bin;!PATH!"
if exist "%LOCALAPPDATA%\Programs\Rust\bin\cargo.exe" set "PATH=%LOCALAPPDATA%\Programs\Rust\bin;!PATH!"

where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed or not in system PATH.
    goto ERROR_EXIT
)

where cargo >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [INFO] Rust / Cargo toolchain is not installed in PATH.
    echo        Use build_installer.bat for Electron NSIS Setup packaging.
    if "%BUILD_CALLER%"=="MASTER" exit /b 0
    pause
    exit /b 0
)

:: STEP 1: Frontend Web Assets (skip if already built by orchestrator)
if not exist "dist\index.html" (
    set "PREV_CALLER=%BUILD_CALLER%"
    set "BUILD_CALLER=MASTER"
    call build_web.bat
    set "BUILD_CALLER=!PREV_CALLER!"
    if !ERRORLEVEL! NEQ 0 goto ERROR_EXIT
)

:: STEP 2: Native C++ Embedded Sidecar
if not exist "src-tauri\bin\ahbiyout_core.exe" (
    set "PREV_CALLER=%BUILD_CALLER%"
    set "BUILD_CALLER=MASTER"
    call build_cpp.bat
    set "BUILD_CALLER=!PREV_CALLER!"
)

:: STEP 3: Compile Tauri Release Binary
echo.
echo [*] Compiling Tauri Standalone Binary (Size-z + LTO)...
call npx tauri build --no-bundle
if %ERRORLEVEL% EQU 0 goto TAURI_BUILD_SUCCESS

echo [WARNING] Initial Tauri build failed. Cleaning Cargo cache and retrying...
pushd src-tauri
cargo clean
popd
call npx tauri build --no-bundle
if %ERRORLEVEL% NEQ 0 goto ERROR_EXIT

:TAURI_BUILD_SUCCESS
set "SOURCE_EXE=src-tauri\target\release\AhBi_Service_Manager.exe"
if not exist "!SOURCE_EXE!" (
    for /r "src-tauri\target\release" %%f in (*AhBi*.exe) do set "SOURCE_EXE=%%f"
)
if not exist "!SOURCE_EXE!" (
    echo [ERROR] Could not locate compiled Tauri binary in src-tauri\target\release.
    goto ERROR_EXIT
)

if not exist "release" mkdir "release"
if not exist "release\standalone" mkdir "release\standalone"
if not exist "release\bin" mkdir "release\bin"

copy /Y "!SOURCE_EXE!" "release\standalone\AhBi_Service_Manager.exe" >nul
if exist "release\AhBi_Service_Manager.exe" del /F /Q "release\AhBi_Service_Manager.exe" >nul 2>&1
if exist "bin\ahbiyout_core.exe" copy /Y "bin\ahbiyout_core.exe" "release\bin\ahbiyout_core.exe" >nul

where upx >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [*] Compressing standalone binary with UPX...
    upx --best --ultra-brute "release\standalone\AhBi_Service_Manager.exe" 2>nul
)

echo.
echo =======================================================================
echo [SUCCESS] Tauri Standalone Build Ready!
echo     ├── release\standalone\AhBi_Service_Manager.exe
echo     └── release\bin\ahbiyout_core.exe
echo =======================================================================
if "%BUILD_CALLER%"=="MASTER" exit /b 0
start "" explorer.exe "release\standalone"
pause
exit /b 0

:ERROR_EXIT
echo.
echo =======================================================================
echo [ERROR] Tauri standalone build failed.
echo =======================================================================
if "%BUILD_CALLER%"=="MASTER" exit /b 1
pause
exit /b 1
