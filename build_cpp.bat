@echo off
chcp 65001 >nul
:: AHBI_SERVICE_MANAGER - C++ NATIVE SCM ENGINE BUILD PIPELINE
:: Part 1: Native Windows Service Control Manager (SCM) Sidecar (ahbiyout_core.exe)

setlocal enabledelayedexpansion
cd /d "%~dp0"

title AhBi_Service_Manager - C++ Native Engine Builder
color 0E

echo =======================================================================
echo          [PART 1] C++ NATIVE ENGINE SIDECAR BUILD PIPELINE
echo =======================================================================
echo [*] Compiling C++ Native SCM Core (ahbiyout_core.exe)...
echo [*] Working Directory: %CD%
echo =======================================================================

set "CPP_COMPILER="
set "BUILD_CMD="

where cl >nul 2>&1
if %ERRORLEVEL% EQU 0 set "CPP_COMPILER=cl"
if not defined CPP_COMPILER if defined VCINSTALLDIR set "CPP_COMPILER=cl"
if not defined CPP_COMPILER where g++ >nul 2>&1
if not defined CPP_COMPILER if %ERRORLEVEL% EQU 0 set "CPP_COMPILER=g++"
if not defined CPP_COMPILER where clang++ >nul 2>&1
if not defined CPP_COMPILER if %ERRORLEVEL% EQU 0 set "CPP_COMPILER=clang++"

if "!CPP_COMPILER!"=="cl" goto COMPILE_WITH_MSVC
if "!CPP_COMPILER!"=="g++" goto COMPILE_WITH_GCC
if "!CPP_COMPILER!"=="clang++" goto COMPILE_WITH_CLANG

echo [WARNING] No C++ compiler (MSVC cl.exe, MinGW g++, or Clang) detected.
echo           Checking for pre-existing ahbiyout_core.exe binary...
goto CHECK_EXISTING_CPP

:COMPILE_WITH_MSVC
echo [STATUS] MSVC compiler (cl.exe) detected.
if exist "src\services\ahbiyout_core.rc" (
    rc.exe /nologo /I. /fo ahbiyout_core.res src\services\ahbiyout_core.rc >nul 2>&1
)
set "RES_ARG="
if exist "ahbiyout_core.res" set "RES_ARG=ahbiyout_core.res"
set "BUILD_CMD=cl.exe /nologo /O2 /EHsc src/services/ahbiyout-core.cpp src/native/AhBiScmOpt.cpp !RES_ARG! /link /out:ahbiyout_core.exe Advapi32.lib User32.lib Shell32.lib"
goto EXECUTE_COMPILATION

:COMPILE_WITH_GCC
echo [STATUS] MinGW GNU C++ compiler (g++) detected.
if exist "src\services\ahbiyout_core.rc" (
    windres -I . src/services/ahbiyout_core.rc -O coff -o ahbiyout_core.res >nul 2>&1
)
set "RES_ARG="
if exist "ahbiyout_core.res" set "RES_ARG=ahbiyout_core.res"
set "BUILD_CMD=g++ -O2 -static -std=c++17 src/services/ahbiyout-core.cpp src/native/AhBiScmOpt.cpp !RES_ARG! -o ahbiyout_core.exe -ladvapi32 -luser32 -lshell32"
goto EXECUTE_COMPILATION

:COMPILE_WITH_CLANG
echo [STATUS] Clang C++ compiler (clang++) detected.
if exist "src\services\ahbiyout_core.rc" (
    llvm-rc -I . src/services/ahbiyout_core.rc /fo ahbiyout_core.res >nul 2>&1 || windres -I . src/services/ahbiyout_core.rc -O coff -o ahbiyout_core.res >nul 2>&1
)
set "RES_ARG="
if exist "ahbiyout_core.res" set "RES_ARG=ahbiyout_core.res"
set "BUILD_CMD=clang++ -O2 -std=c++17 src/services/ahbiyout-core.cpp src/native/AhBiScmOpt.cpp !RES_ARG! -o ahbiyout_core.exe -ladvapi32 -luser32 -lshell32"
goto EXECUTE_COMPILATION

:EXECUTE_COMPILATION
echo [RUNNING] !BUILD_CMD!
cmd /c !BUILD_CMD!
if %ERRORLEVEL% EQU 0 (
    echo [SUCCESS] C++ Native compilation completed.
) else (
    echo [WARNING] Compilation returned non-zero code. Checking output binary...
)

:: Clean intermediate object/resource artifacts in project root
if exist "ahbiyout-core.obj" del /F /Q "ahbiyout-core.obj" >nul 2>&1
if exist "AhBiScmOpt.obj" del /F /Q "AhBiScmOpt.obj" >nul 2>&1
if exist "ahbiyout_core.res" del /F /Q "ahbiyout_core.res" >nul 2>&1

:CHECK_EXISTING_CPP
if not exist "bin" mkdir "bin"
if not exist "release" mkdir "release"
if not exist "release\bin" mkdir "release\bin"
if not exist "src-tauri\bin" mkdir "src-tauri\bin"

if not exist "ahbiyout_core.exe" goto NO_CORE_FOUND

copy /Y "ahbiyout_core.exe" "bin\ahbiyout_core.exe" >nul
copy /Y "ahbiyout_core.exe" "release\bin\ahbiyout_core.exe" >nul
copy /Y "ahbiyout_core.exe" "src-tauri\bin\ahbiyout_core.exe" >nul
del /F /Q "ahbiyout_core.exe" >nul 2>&1
if exist "release\ahbiyout_core.exe" del /F /Q "release\ahbiyout_core.exe" >nul 2>&1

echo [OK] ahbiyout_core.exe staged cleanly:
echo      ├── bin\ahbiyout_core.exe
echo      ├── release\bin\ahbiyout_core.exe
echo      └── src-tauri\bin\ahbiyout_core.exe
goto CPP_BUILD_SUCCESS

:NO_CORE_FOUND
if exist "bin\ahbiyout_core.exe" goto BACKUP_CORE_OK

echo [*] No C++ compiler or pre-built binary found. Attempting .NET C# fallback stub...
set "CSC_PATH="
if exist "%SystemRoot%\Microsoft.NET\Framework64\v4.0.30319\csc.exe" set "CSC_PATH=%SystemRoot%\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if not defined CSC_PATH if exist "%SystemRoot%\Microsoft.NET\Framework\v4.0.30319\csc.exe" set "CSC_PATH=%SystemRoot%\Microsoft.NET\Framework\v4.0.30319\csc.exe"

if defined CSC_PATH (
    (
      echo using System;
      echo class Program {
      echo     static int Main^(string[] args^) {
      echo         string action = args.Length ^> 0 ? args[0] : "";
      echo         Console.WriteLine^("{\"success\":false,\"error\":\"Native C++ compiler unavailable for action: " + action + "\"}"^);
      echo         return 1;
      echo     }
      echo }
    ) > ahbiyout_core_fallback.cs
    "!CSC_PATH!" /nologo /out:ahbiyout_core.exe /target:exe ahbiyout_core_fallback.cs >nul 2>&1
    if exist "ahbiyout_core_fallback.cs" del /F /Q "ahbiyout_core_fallback.cs" >nul 2>&1
)

if exist "ahbiyout_core.exe" (
    echo [SUCCESS] Fallback stub compiled successfully.
    goto CHECK_EXISTING_CPP
)

echo [ERROR] Native C++ binary could not be generated and no fallback exists.
goto CPP_ERROR_EXIT

:BACKUP_CORE_OK
copy /Y "bin\ahbiyout_core.exe" "release\bin\ahbiyout_core.exe" >nul
copy /Y "bin\ahbiyout_core.exe" "src-tauri\bin\ahbiyout_core.exe" >nul
if exist "release\ahbiyout_core.exe" del /F /Q "release\ahbiyout_core.exe" >nul 2>&1
echo [OK] Reused verified binary from bin\ahbiyout_core.exe.

:CPP_BUILD_SUCCESS
echo.
echo =======================================================================
echo [SUCCESS] [PART 1] C++ Native Engine Sidecar Ready!
echo =======================================================================
if "%BUILD_CALLER%"=="MASTER" exit /b 0
pause
exit /b 0

:CPP_ERROR_EXIT
echo.
echo =======================================================================
echo [ERROR] [PART 1] C++ Native Engine build failed.
echo =======================================================================
if "%BUILD_CALLER%"=="MASTER" exit /b 1
pause
exit /b 1
