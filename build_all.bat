@echo off
chcp 65001 >nul
:: AHBI_SERVICE_MANAGER - MASTER MULTI-PART ORCHESTRATOR PIPELINE
:: Language: English / Korean
:: Description: Orchestrates Part 1 (C++), Part 2 (Web), Part 3 (Tauri), Part 4 (Installer)

setlocal enabledelayedexpansion
cd /d "%~dp0"

title AhBi_Service_Manager - Master Orchestrator Pipeline
color 0A

echo =======================================================================
echo        AHBI_SERVICE_MANAGER - MASTER MULTI-PART BUILD PIPELINE
echo =======================================================================
echo [*] Initializing complete coordinated multi-part build suite...
echo [*] Working Directory: %CD%
echo [*] Local Time: %date% %time%
echo =======================================================================

:: Set Master Caller Flag so subroutines return cleanly without pausing
set "BUILD_CALLER=MASTER"

:: STEP 1: C++ Native Engine Sidecar (ahbiyout_core.exe)
echo.
echo =======================================================================
echo [*] [STEP 1/4] Invoking C++ Native Engine Pipeline (build_cpp.bat)...
echo =======================================================================
call build_cpp.bat
if %ERRORLEVEL% EQU 0 goto STEP1_OK
echo [ERROR] Step 1 (C++ Native Engine) failed. Aborting pipeline.
goto PIPELINE_ERROR_EXIT

:STEP1_OK
echo [OK] Step 1 succeeded.

:: STEP 2: React / Vite Web Frontend (dist/)
echo.
echo =======================================================================
echo [*] [STEP 2/4] Invoking Frontend Web Bundle Pipeline (build_web.bat)...
echo =======================================================================
call build_web.bat
if %ERRORLEVEL% EQU 0 goto STEP2_OK
echo [ERROR] Step 2 (Frontend Web Bundle) failed. Aborting pipeline.
goto PIPELINE_ERROR_EXIT

:STEP2_OK
echo [OK] Step 2 succeeded.

:: STEP 3: Optional Tauri Standalone Suite (if Rust/Cargo is installed)
echo.
echo =======================================================================
echo [*] [STEP 3/4] Checking Tauri Standalone Pipeline (build_tauri_modules.bat)...
echo =======================================================================
where cargo >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    call build_tauri_modules.bat
) else (
    echo [INFO] Rust/Cargo not detected; proceeding directly to Electron NSIS Installer packaging.
)

:STEP3_OK
echo [OK] Step 3 completed.

:: STEP 4: Windows Installer Setup Packaging
echo.
echo =======================================================================
echo [*] [STEP 4/4] Invoking Installer Packaging Pipeline (build_installer.bat)...
echo =======================================================================
call build_installer.bat
if %ERRORLEVEL% EQU 0 goto STEP4_OK
echo [ERROR] Step 4 (Installer Setup Packaging) failed. Aborting pipeline.
goto PIPELINE_ERROR_EXIT

:STEP4_OK
echo [OK] Step 4 succeeded.

:: SUMMARY & AUTO-EXPLORER (STRICT SINGLE-FILE ARCHITECTURE: ZERO DUPLICATES)
echo.
echo =======================================================================
echo    [SUCCESS] ALL MULTI-PART PIPELINES EXECUTED SUCCESSFULLY!
echo =======================================================================

:: 1. Ensure all individual subfolders exist
if not exist "release\installer" mkdir "release\installer"
if not exist "release\modules" mkdir "release\modules"
if not exist "release\bin" mkdir "release\bin"
if not exist "release\web" mkdir "release\web"

:: 2. Ensure web frontend assets are synchronized into release\web\
if exist "dist" xcopy /E /I /Y "dist" "release\web" >nul 2>&1

:: 3. Clean up any leftover duplicate root binaries to maintain strict single-file rule
for %%F in (release\*.exe) do (
    del /F /Q "%%F" >nul 2>&1
)

echo [*] Strict Single-File Architecture (Zero Duplicates in release\):
echo.
echo     📁 release\
echo     ├── 📁 installer\ (Windows Setup and Portable Installers)
if exist "release\installer" for %%I in (release\installer\*.exe) do echo     │   ├── %%~nxI
echo     ├── 📁 modules\ (Standalone Executable - Single Canonical Binary)
if exist "release\modules\AhBi_Service_Manager.exe" echo     │   └── AhBi_Service_Manager.exe (★ Standalone Service Manager)
echo     ├── 📁 bin\ (Native C++ Sidecar Engine - Single Canonical Binary)
if exist "release\bin\ahbiyout_core.exe" echo     │   └── ahbiyout_core.exe
echo     └── 📁 web\ (Production Frontend Bundle Assets)
if exist "release\web\index.html" echo         └── index.html + assets\
echo =======================================================================
echo.
echo [*] Opening release folder in Windows File Explorer...
start "" explorer.exe "release"
echo.
echo Press any key to exit this window...
pause
exit /b 0

:PIPELINE_ERROR_EXIT
echo.
echo =======================================================================
echo [CRITICAL ERROR] The multi-part build pipeline encountered an error.
echo =======================================================================
echo Window Keep-Alive: Window will not close automatically.
echo Review the error log above. Press any key to return...
pause
exit /b 1
