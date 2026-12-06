@echo off
chcp 65001 >nul
:: AHBI_SERVICE_MANAGER - WEB FRONTEND BUNDLE PIPELINE
:: Part 2: TypeScript Lint Verification + React / Vite Production Bundle

setlocal enabledelayedexpansion
cd /d "%~dp0"

title AhBi_Service_Manager - Frontend Web Bundler
color 0B

echo =======================================================================
echo          [PART 2] REACT / VITE PRODUCTION ASSET BUILD PIPELINE
echo =======================================================================
echo [*] Working Directory: %CD%
echo =======================================================================

where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed or not present in system PATH.
    goto WEB_ERROR_EXIT
)

where npm >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] npm is not installed or not present in system PATH.
    goto WEB_ERROR_EXIT
)

if not exist "node_modules" (
    echo [*] Installing npm dependencies...
    call npm ci || call npm install
    if %ERRORLEVEL% NEQ 0 goto WEB_ERROR_EXIT
)

echo [*] Running TypeScript verification (npm run lint)...
call npm run lint
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] TypeScript lint check failed.
    goto WEB_ERROR_EXIT
)

echo [*] Bundling React frontend assets via Vite (npm run build)...
call npm run build
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Vite build failed.
    goto WEB_ERROR_EXIT
)

if not exist "dist\index.html" (
    echo [ERROR] dist\index.html was not generated after build.
    goto WEB_ERROR_EXIT
)

if not exist "release" mkdir "release"
if exist "release\web" rd /S /Q "release\web" >nul 2>&1
mkdir "release\web"
xcopy /E /I /Y "dist" "release\web" >nul 2>&1

echo.
echo [OK] Production assets compiled to dist\ and staged to release\web\
echo =======================================================================
echo [SUCCESS] [PART 2] Web Frontend Production Assets Ready!
echo =======================================================================
if "%BUILD_CALLER%"=="MASTER" exit /b 0
pause
exit /b 0

:WEB_ERROR_EXIT
echo.
echo =======================================================================
echo [ERROR] [PART 2] Web Frontend build failed.
echo =======================================================================
if "%BUILD_CALLER%"=="MASTER" exit /b 1
pause
exit /b 1
