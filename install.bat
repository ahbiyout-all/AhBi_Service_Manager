@echo off
chcp 65001 >nul
:: AHBI_SERVICE_MANAGER - AUTOMATED SYSTEM INSTALLER SCRIPT
:: Supports: Unpacked Multi-File Deployment, Existing Install Prompt (Delete/Overwrite), Silent Mode (/S), and Silent Dual Firewall Registration

cd /d "%~dp0"
setlocal enabledelayedexpansion

set "APP_NAME=AhBi_Service_Manager"
set "APP_VERSION=1.2.5"
set "DEFAULT_INSTALL_PATH=C:\Program Files\AhBi_Service_Manager"
set "TARGET_PATH=%DEFAULT_INSTALL_PATH%"
set "SILENT_MODE=0"
set "INSTALL_ACTION=OVERWRITE"

:: Parse command-line arguments (/S, --silent, /QUIET, /CLEAN, /OVERWRITE, /D=path)
for %%A in (%*) do (
    if /I "%%~A"=="/S" set "SILENT_MODE=1"
    if /I "%%~A"=="/SILENT" set "SILENT_MODE=1"
    if /I "%%~A"=="--silent" set "SILENT_MODE=1"
    if /I "%%~A"=="/QUIET" set "SILENT_MODE=1"
    if /I "%%~A"=="/CLEAN" set "INSTALL_ACTION=CLEAN"
    if /I "%%~A"=="/OVERWRITE" set "INSTALL_ACTION=OVERWRITE"
    set "ARG_VAL=%%~A"
    if /I "!ARG_VAL:~0,3!"=="/D=" set "TARGET_PATH=!ARG_VAL:~3!"
)

title %APP_NAME% v%APP_VERSION% - System Installer

if "%SILENT_MODE%"=="0" (
    color 0B
    echo =======================================================================
    echo       %APP_NAME% v%APP_VERSION% - SYSTEM INSTALLATION WIZARD
    echo =======================================================================
    echo [*] Target Directory: "%TARGET_PATH%"
    echo [*] Options: /S ^(Silent^), /CLEAN ^(Remove prior first^), /D=Path
    echo =======================================================================
)

:: Check for existing installation
set "EXISTING_FOUND=0"
if exist "%TARGET_PATH%\AhBi_Service_Manager.exe" set "EXISTING_FOUND=1"
reg query "HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\com.ahbi.servicemanager" >nul 2>&1 && set "EXISTING_FOUND=1"
reg query "HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\AhBiServiceManager" >nul 2>&1 && set "EXISTING_FOUND=1"

if "%EXISTING_FOUND%"=="1" (
    if "%SILENT_MODE%"=="0" (
        echo.
        echo [!] 기존 %APP_NAME% 설치가 감지되었습니다: "%TARGET_PATH%"
        echo     [1] 기존 앱 삭제 후 새로 설치
        echo     [2] 기존 경로에 덮어쓰기 설치 ^(기본값^)
        echo     [3] 설치 취소
        set "USER_CHOICE="
        set /p USER_CHOICE="선택 [1/2/3]: "
        if "!USER_CHOICE!"=="1" set "INSTALL_ACTION=CLEAN"
        if "!USER_CHOICE!"=="3" (
            echo [*] 설치가 취소되었습니다.
            exit /b 0
        )
    )
)

powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "& {
    $ErrorActionPreference = 'Stop'
    $installPath = '%TARGET_PATH%'
    $sourceDir = '%~dp0'
    $appName = '%APP_NAME%'
    $appVersion = '%APP_VERSION%'
    $versionedName = '%APP_NAME% v%APP_VERSION%'
    $actionMode = '%INSTALL_ACTION%'
    $isSilent = ('%SILENT_MODE%' -eq '1')
    $registryPath = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\AhBiServiceManager'

    # Stop running processes cleanly
    taskkill /F /IM AhBi_Service_Manager.exe /T 2>$null | Out-Null
    taskkill /F /IM ahbiyout_core.exe /T 2>$null | Out-Null

    if ($actionMode -eq 'CLEAN' -and (Test-Path $installPath)) {
        if (-not $isSilent) { Write-Host '[*] Removing existing installation...' -ForegroundColor Yellow }
        Remove-Item -Path (Join-Path $installPath 'resources') -Recurse -Force -ErrorAction SilentlyContinue
        Remove-Item -Path (Join-Path $installPath 'modules') -Recurse -Force -ErrorAction SilentlyContinue
        Remove-Item -Path (Join-Path $installPath 'bin') -Recurse -Force -ErrorAction SilentlyContinue
        Remove-Item -Path (Join-Path $installPath 'AhBi_Service_Manager.exe') -Force -ErrorAction SilentlyContinue
    }

    # 1. Create runtime directory structure (Unpacked Multi-File, No Docs / No Portable)
    $binDir = Join-Path $installPath 'bin'
    $logsDir = Join-Path $installPath 'Logs'
    $backupsDir = Join-Path $installPath 'Backups'
    foreach ($d in @($installPath, $binDir, $logsDir, $backupsDir)) {
        if (!(Test-Path $d)) { New-Item -ItemType Directory -Path $d -Force | Out-Null }
    }

    # 2. Deploy Unpacked Application Directory or Main Executable
    $unpackedDir = Join-Path $sourceDir 'release\win-unpacked'
    if (Test-Path (Join-Path $unpackedDir 'AhBi_Service_Manager.exe')) {
        Get-ChildItem -Path $unpackedDir | ForEach-Object {
            if ($_.Name -notmatch '\.(md|txt)$' -and $_.Name -notmatch 'Portable') {
                Copy-Item -Path $_.FullName -Destination $installPath -Recurse -Force
            }
        }
    } else {
        $possibleSources = @(
            (Join-Path $sourceDir 'AhBi_Service_Manager.exe'),
            (Join-Path $sourceDir 'release\AhBi_Service_Manager.exe')
        )
        $mainExeDest = Join-Path $installPath 'AhBi_Service_Manager.exe'
        foreach ($s in $possibleSources) {
            if (Test-Path $s) {
                Copy-Item -Path $s -Destination $mainExeDest -Force
                break
            }
        }
    }

    # 3. Deploy Native C++ Core Sidecar
    $coreDest = Join-Path $binDir 'ahbiyout_core.exe'
    foreach ($cs in @(
        (Join-Path $sourceDir 'ahbiyout_core.exe'),
        (Join-Path $sourceDir 'bin\ahbiyout_core.exe'),
        (Join-Path $sourceDir 'release\bin\ahbiyout_core.exe')
    )) {
        if (Test-Path $cs) {
            Copy-Item -Path $cs -Destination $coreDest -Force
            break
        }
    }

    # 4. Silently Register Windows Firewall Rules (Base Name + Versioned Name)
    $mainExePath = Join-Path $installPath 'AhBi_Service_Manager.exe'
    if (Test-Path $mainExePath) {
        foreach ($ruleName in @($appName, $versionedName)) {
            & netsh.exe advfirewall firewall delete rule name=""$ruleName"" 2>$null | Out-Null
            & netsh.exe advfirewall firewall add rule name=""$ruleName"" dir=in action=allow program=""$mainExePath"" enable=yes profile=any 2>$null | Out-Null
            & netsh.exe advfirewall firewall add rule name=""$ruleName"" dir=out action=allow program=""$mainExePath"" enable=yes profile=any 2>$null | Out-Null
        }
    }

    # 5. Desktop Shortcut & Uninstall Registry
    try {
        $WshShell = New-Object -ComObject WScript.Shell
        $DesktopPath = [System.Environment]::GetFolderPath('Desktop')
        $Shortcut = $WshShell.CreateShortcut((Join-Path $DesktopPath ""$appName.lnk""))
        $Shortcut.TargetPath = $mainExePath
        $Shortcut.WorkingDirectory = $installPath
        $Shortcut.Description = $versionedName
        $Shortcut.Save()
    } catch {}

    try {
        if (!(Test-Path $registryPath)) { New-Item -Path $registryPath -Force | Out-Null }
        Set-ItemProperty -Path $registryPath -Name 'DisplayName' -Value $versionedName -Force
        Set-ItemProperty -Path $registryPath -Name 'DisplayVersion' -Value $appVersion -Force
        Set-ItemProperty -Path $registryPath -Name 'Publisher' -Value 'AhBiYout ((주)청운정보시스템 / CISNET)' -Force
        Set-ItemProperty -Path $registryPath -Name 'InstallLocation' -Value $installPath -Force
    } catch {}

    if (-not $isSilent) {
        Write-Host '[SUCCESS] Installation & Firewall registration completed.' -ForegroundColor Green
    }
}"

if "%SILENT_MODE%"=="0" pause
exit /b %ERRORLEVEL%
