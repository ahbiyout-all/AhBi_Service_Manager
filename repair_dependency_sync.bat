@echo off
chcp 65001 >nul
rem =======================================================================
rem AHBI_SERVICE_MANAGER - DEPENDENCY ^& PACKAGE-LOCK REPAIR SCRIPT
rem Re-synchronizes package-lock.json with package.json and validates via npm ci.
rem Target Repo: https://github.com/AhBiYout-all/AhBi_Service_Manager
rem =======================================================================

setlocal enabledelayedexpansion
cd /d "%~dp0"

title AhBi_Service_Manager - Dependency ^& Lockfile Repair Tool
color 0A

echo =======================================================================
echo    AHBI_SERVICE_MANAGER - DEPENDENCY ^& LOCKFILE REPAIR AUTOMATOR
echo =======================================================================
echo [*] Working Directory: %CD%
echo [*] Objective: Resolve EUSAGE / lockfile mismatch errors by force-syncing
echo                package-lock.json with package.json and verifying with npm ci.
echo =======================================================================
echo.

rem 1. Check Node.js & npm Environment
echo [*] Step 1: Checking Node.js and npm environment...
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    color 0C
    echo [ERROR] Node.js is not installed or not found in system PATH.
    echo Please install Node.js v22+ from https://nodejs.org/
    pause
    exit /b 1
)

for /f "tokens=*" %%v in ('node -v') do set NODE_VER=%%v
for /f "tokens=*" %%v in ('npm -v') do set NPM_VER=%%v

echo [OK] Detected Node.js: !NODE_VER! / npm: !NPM_VER!
echo.

rem 2. Verify package.json Presence
if not exist "package.json" (
    color 0C
    echo [ERROR] package.json not found in %CD%.
    echo Please run this script from the root of AhBi_Service_Manager project.
    pause
    exit /b 1
)

rem 3. Step 2: Forcefully Regenerate & Sync package-lock.json via npm install
echo =======================================================================
echo [*] Step 2: Regenerating package-lock.json to match package.json...
echo =======================================================================
echo Command: npm install
call npm install
if %ERRORLEVEL% NEQ 0 (
    color 0C
    echo.
    echo [ERROR] npm install encountered an error during dependency resolution.
    echo Attempting clean fallback with npm cache verify...
    call npm cache verify
    echo Retrying npm install...
    call npm install
    if %ERRORLEVEL% NEQ 0 (
        echo [FATAL ERROR] Failed to synchronize package-lock.json.
        pause
        exit /b 1
    )
)
echo [SUCCESS] package-lock.json regenerated and synchronized!
echo.

rem 4. Step 3: Validate Lockfile Integrity via npm ci
echo =======================================================================
echo [*] Step 3: Verifying CI/CD Strict Lockfile Integrity (npm ci)...
echo =======================================================================
echo Command: npm ci
call npm ci
if %ERRORLEVEL% NEQ 0 (
    color 0C
    echo.
    echo [ERROR] npm ci strict verification failed.
    echo Please review dependency declarations in package.json.
    pause
    exit /b 1
)
echo [SUCCESS] Strict npm ci verification passed! Development and Production lockfiles are 100%% in sync.
echo.

rem 5. Step 4: Staging updated lockfile for Git commit
where git >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    if exist ".git" (
        echo [*] Step 4: Staging package.json and package-lock.json in Git...
        git add package.json package-lock.json .github/workflows/release.yml 2>nul
        echo [SUCCESS] Staged lockfile changes for Git.
        echo [HINT] Commit and push the synchronized package-lock.json to GitHub to trigger Actions.
        echo.
    )
)

echo =======================================================================
echo [COMPLETE] Dependency synchronization repair finished successfully!
echo            EUSAGE lockfile mismatch errors have been resolved.
echo =======================================================================
echo.
pause
