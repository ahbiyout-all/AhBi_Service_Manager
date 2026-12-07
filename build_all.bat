@echo off
chcp 65001 >nul
:: AHBI_SERVICE_MANAGER - MASTER MULTI-PART ORCHESTRATOR PIPELINE
:: Coordinates: Version Sync -> C++ Sidecar -> React Web -> Portable EXE -> Optional Tauri -> NSIS Setup Installer

setlocal enabledelayedexpansion
cd /d "%~dp0"

title AhBi_Service_Manager - Master Orchestrator Pipeline
color 0A

echo =======================================================================
echo        AHBI_SERVICE_MANAGER - MASTER MULTI-PART BUILD PIPELINE
echo =======================================================================
echo [*] Working Directory: %CD%
echo [*] Local Time: %date% %time%
echo =======================================================================

where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is required to run the build pipeline.
    goto PIPELINE_ERROR_EXIT
)

node scripts/sync_version.js
set "BUILD_CALLER=MASTER"

:: STEP 1: C++ Native Engine Sidecar
echo.
echo [*] [STEP 1/5] Building C++ Native Engine (build_cpp.bat)...
call build_cpp.bat
if %ERRORLEVEL% NEQ 0 goto PIPELINE_ERROR_EXIT

:: STEP 2: React / Vite Web Frontend
echo.
echo [*] [STEP 2/5] Building Frontend Web Bundle (build_web.bat)...
call build_web.bat
if %ERRORLEVEL% NEQ 0 goto PIPELINE_ERROR_EXIT

:: STEP 3: Windows Portable Single-File Executable
echo.
echo [*] [STEP 3/5] Packaging Windows Portable EXE (build_portable.bat)...
call build_portable.bat
if %ERRORLEVEL% NEQ 0 goto PIPELINE_ERROR_EXIT

:: STEP 4: Optional Tauri Standalone Binary (when Rust/Cargo is present)
echo.
echo [*] [STEP 4/5] Checking Tauri Standalone Pipeline (build_tauri_modules.bat)...
where cargo >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    call build_tauri_modules.bat
) else (
    echo [INFO] Rust/Cargo not detected; skipping Tauri standalone executable.
)

:: STEP 5: Windows Unpacked Multi-File NSIS Setup Installer
echo.
echo [*] [STEP 5/5] Packaging Windows Setup Installer (build_installer.bat)...
call build_installer.bat
if %ERRORLEVEL% NEQ 0 goto PIPELINE_ERROR_EXIT

:: Cleanup loose root executables inside release\
for %%F in (release\*.exe) do del /F /Q "%%F" >nul 2>&1

echo.
echo =======================================================================
echo    [SUCCESS] ALL MULTI-PART PIPELINES EXECUTED SUCCESSFULLY!
echo =======================================================================
echo     📁 release\
echo     ├── 📁 installer\  (Windows Unpacked Multi-File NSIS Setup)
if exist "release\installer" for %%I in (release\installer\*.exe) do echo     │   └── %%~nxI
echo     ├── 📁 portable\   (Windows Single-File Portable EXE)
if exist "release\portable" for %%P in (release\portable\*.exe) do echo     │   └── %%~nxP
if exist "release\tauri" (
echo     ├── 📁 tauri\      (Tauri Standalone Portable Binary)
    for %%T in (release\tauri\*.exe) do echo     │   └── %%~nxT
)
if exist "release\standalone\AhBi_Service_Manager.exe" (
echo     ├── 📁 standalone\ (Tauri Quick-Launch Binary)
echo     │   └── AhBi_Service_Manager.exe
)
echo     ├── 📁 bin\        (Native C++ SCM Sidecar)
if exist "release\bin\ahbiyout_core.exe" echo     │   └── ahbiyout_core.exe
echo     └── 📁 web\        (Production Frontend Bundle Assets)
echo         └── index.html + assets\
echo =======================================================================
echo.
start "" explorer.exe "release"
pause
exit /b 0

:PIPELINE_ERROR_EXIT
echo.
echo =======================================================================
echo [CRITICAL ERROR] The multi-part build pipeline encountered an error.
echo =======================================================================
pause
exit /b 1
