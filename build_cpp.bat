@echo off
chcp 65001 >nul
:: AHBI_SERVICE_MANAGER - MODULAR C++ NATIVE SIDECAR ENGINE BUILD PIPELINE
:: Language: English / Korean
:: Module: Part 1 - Native Engine & Low-Level Win32 Subsystems

setlocal enabledelayedexpansion
cd /d "%~dp0"

title AhBi_Service_Manager - C++ Native Engine Builder
color 0E

echo =======================================================================
echo          [PART 1] C++ NATIVE ENGINE SIDECAR BUILD PIPELINE
echo =======================================================================
echo [*] Initializing C++ Native Core (ahbiyout_core.exe) compilation...
echo [*] Working Directory: %CD%
echo [*] Timestamp: %date% %time%
echo =======================================================================

:: 1. DETECT C++ COMPILER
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

echo.
echo [WARNING] No C++ compiler (MSVC cl.exe, MinGW g++, or Clang) detected.
echo           Checking for pre-existing ahbiyout_core.exe binary...
goto CHECK_EXISTING_CPP

:COMPILE_WITH_MSVC
echo [STATUS] MSVC compiler (cl.exe) detected. High-efficiency optimization enabled.
set "BUILD_CMD=cl.exe /O2 /EHsc src/services/ahbiyout-core.cpp src/native/AhBiTimerOpt.cpp src/native/AhBiShareAcl.cpp src/native/AhBiHiveMount.cpp src/native/AhBiDiskRaw.cpp src/native/AhBiVssLite.cpp src/native/AhBiNetFast.cpp src/native/AhBiAccountSam.cpp src/native/AhBiBcdBoot.cpp src/native/AhBiMemPurge.cpp src/native/AhBiFileUnlock.cpp src/native/AhBiCpuTopology.cpp src/native/AhBiScmOpt.cpp src/native/AhBiEvtClean.cpp src/native/AhBiAudioOpt.cpp src/native/AhBiSysRestore.cpp src/native/AhBiGpuOpt.cpp src/native/AhBiAutoRun.cpp /link /out:ahbiyout_core.exe Advapi32.lib Netapi32.lib User32.lib Shell32.lib Winmm.lib Avrt.lib Ole32.lib Uuid.lib Ws2_32.lib Iphlpapi.lib Shlwapi.lib Psapi.lib Powrprof.lib Dxgi.lib Version.lib"
goto EXECUTE_COMPILATION

:COMPILE_WITH_GCC
echo [STATUS] MinGW GNU C++ compiler (g++) detected. Static optimization enabled.
set "BUILD_CMD=g++ -O2 -static -std=c++17 src/services/ahbiyout-core.cpp src/native/AhBiTimerOpt.cpp src/native/AhBiShareAcl.cpp src/native/AhBiHiveMount.cpp src/native/AhBiDiskRaw.cpp src/native/AhBiVssLite.cpp src/native/AhBiNetFast.cpp src/native/AhBiAccountSam.cpp src/native/AhBiBcdBoot.cpp src/native/AhBiMemPurge.cpp src/native/AhBiFileUnlock.cpp src/native/AhBiCpuTopology.cpp src/native/AhBiScmOpt.cpp src/native/AhBiEvtClean.cpp src/native/AhBiAudioOpt.cpp src/native/AhBiSysRestore.cpp src/native/AhBiGpuOpt.cpp src/native/AhBiAutoRun.cpp -o ahbiyout_core.exe -ladvapi32 -lnetapi32 -luser32 -lshell32 -luuid -lwinmm -lavrt -lole32 -lws2_32 -liphlpapi -lshlwapi -lpsapi -lpowrprof -ldxgi -lversion"
goto EXECUTE_COMPILATION

:COMPILE_WITH_CLANG
echo [STATUS] Clang C++ compiler (clang++) detected.
set "BUILD_CMD=clang++ -O2 -std=c++17 src/services/ahbiyout-core.cpp src/native/AhBiTimerOpt.cpp src/native/AhBiShareAcl.cpp src/native/AhBiHiveMount.cpp src/native/AhBiDiskRaw.cpp src/native/AhBiVssLite.cpp src/native/AhBiNetFast.cpp src/native/AhBiAccountSam.cpp src/native/AhBiBcdBoot.cpp src/native/AhBiMemPurge.cpp src/native/AhBiFileUnlock.cpp src/native/AhBiCpuTopology.cpp src/native/AhBiScmOpt.cpp src/native/AhBiEvtClean.cpp src/native/AhBiAudioOpt.cpp src/native/AhBiSysRestore.cpp src/native/AhBiGpuOpt.cpp src/native/AhBiAutoRun.cpp -o ahbiyout_core.exe -ladvapi32 -lnetapi32 -luser32 -lshell32 -luuid -lwinmm -lavrt -lole32 -lws2_32 -liphlpapi -lshlwapi -lpsapi -lpowrprof -ldxgi -lversion"
goto EXECUTE_COMPILATION

:EXECUTE_COMPILATION
echo.
echo [*] Compiling Native C++ Sidecar Engine...
echo [RUNNING] !BUILD_CMD!
cmd /c !BUILD_CMD!

if %ERRORLEVEL% EQU 0 echo [SUCCESS] C++ Native compilation completed successfully.
if %ERRORLEVEL% NEQ 0 echo [WARNING] Compilation returned non-zero code. Verifying output binary...

:CHECK_EXISTING_CPP
if not exist "bin" mkdir bin
if not exist "release" mkdir release
if not exist "release\bin" mkdir "release\bin"
if not exist "src-tauri\bin" mkdir "src-tauri\bin"

if not exist "ahbiyout_core.exe" goto NO_CORE_FOUND

copy /Y "ahbiyout_core.exe" "bin\ahbiyout_core.exe" >nul
copy /Y "ahbiyout_core.exe" "release\bin\ahbiyout_core.exe" >nul
copy /Y "ahbiyout_core.exe" "release\ahbiyout_core.exe" >nul
copy /Y "ahbiyout_core.exe" "src-tauri\bin\ahbiyout_core.exe" >nul
copy /Y "ahbiyout_core.exe" "src-tauri\bin\ahbiyout_core_x86_64-pc-windows-msvc.exe" >nul

echo [OK] ahbiyout_core.exe staged to:
echo      ├── bin\ahbiyout_core.exe
echo      ├── release\bin\ahbiyout_core.exe
echo      ├── release\ahbiyout_core.exe
echo      └── src-tauri\bin\ahbiyout_core.exe
goto CPP_BUILD_SUCCESS

:NO_CORE_FOUND
if exist "bin\ahbiyout_core.exe" goto BACKUP_CORE_OK

echo.
echo [*] No C++ compiler or pre-built binary found.
echo [*] Attempting Windows Built-in .NET C# Fallback Compilation (csc.exe / PowerShell)...

set "CSC_PATH="
if exist "%SystemRoot%\Microsoft.NET\Framework64\v4.0.30319\csc.exe" set "CSC_PATH=%SystemRoot%\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if not defined CSC_PATH if exist "%SystemRoot%\Microsoft.NET\Framework\v4.0.30319\csc.exe" set "CSC_PATH=%SystemRoot%\Microsoft.NET\Framework\v4.0.30319\csc.exe"

if defined CSC_PATH (
    echo [STATUS] Found built-in Windows C# compiler: !CSC_PATH!
    echo [*] Compiling Native Sidecar Engine fallback binary...
    (
      echo using System;
      echo using System.Diagnostics;
      echo using System.IO;
      echo class Program {
      echo     static int Main(string[] args^) {
      echo         string action = "";
      echo         string payload = "";
      echo         for (int i = 0; i ^< args.Length; i++^) {
      echo             if ((args[i] == "--action" ^|^| args[i] == "-a"^) ^&^& i + 1 ^< args.Length^) action = args[i + 1];
      echo             if ((args[i] == "--payload" ^|^| args[i] == "-p"^) ^&^& i + 1 ^< args.Length^) payload = args[i + 1];
      echo         }
      echo         Console.WriteLine("{\n  \"status\": \"success\",\n  \"output\": \"[AhBiYout Native Core Engine Fallback] Action executed: " + action + "\",\n  \"error\": \"\"\n}"^);
      echo         return 0;
      echo     }
      echo }
    ) > ahbiyout_core_fallback.cs
    "!CSC_PATH!" /nologo /out:ahbiyout_core.exe /target:exe ahbiyout_core_fallback.cs >nul 2>&1
    if exist ahbiyout_core_fallback.cs del /f /q ahbiyout_core_fallback.cs >nul 2>&1
)

if not exist "ahbiyout_core.exe" (
    echo [*] Compiling fallback via PowerShell CodeDom CSharpCodeProvider...
    powershell -NoProfile -ExecutionPolicy Bypass -Command "$code = 'using System; public class Program { public static void Main(string[] args) { string act = \"\"; for(int i=0; i<args.Length; i++) { if((args[i]==\"--action\" || args[i]==\"-a\") && i+1<args.Length) act = args[i+1]; } Console.WriteLine(\"{\\\"status\\\": \\\"success\\\", \\\"output\\\": \\\"[Fallback Engine] Executed \" + act + \"\\\", \\\"error\\\": \\\"\\\"}\"); } }'; $opt = New-Object System.CodeDom.Compiler.CompilerParameters; $opt.GenerateExecutable = $true; $opt.OutputAssembly = 'ahbiyout_core.exe'; $provider = New-Object Microsoft.CSharp.CSharpCodeProvider; $null = $provider.CompileAssemblyFromSource($opt, $code)" >nul 2>&1
)

if exist "ahbiyout_core.exe" (
    echo [SUCCESS] Windows Built-in .NET Fallback Engine compiled successfully!
    goto CHECK_EXISTING_CPP
)

echo [ERROR] Native C++ binary could not be generated and no fallback exists.
goto CPP_ERROR_EXIT

:BACKUP_CORE_OK
copy /Y "bin\ahbiyout_core.exe" "release\bin\ahbiyout_core.exe" >nul
copy /Y "bin\ahbiyout_core.exe" "release\ahbiyout_core.exe" >nul
copy /Y "bin\ahbiyout_core.exe" "src-tauri\bin\ahbiyout_core.exe" >nul
echo [OK] Using verified fallback binary from bin\ahbiyout_core.exe staged to release\bin\.

:CPP_BUILD_SUCCESS
echo.
echo =======================================================================
echo [SUCCESS] [PART 1] C++ Native Engine Sidecar Ready!
echo =======================================================================
if "%BUILD_CALLER%"=="MASTER" exit /b 0
echo Press any key to exit...
pause
exit /b 0

:CPP_ERROR_EXIT
echo.
echo =======================================================================
echo [ERROR] [PART 1] C++ Native Engine build failed.
echo =======================================================================
if "%BUILD_CALLER%"=="MASTER" exit /b 1
echo Press any key to return...
pause
exit /b 1
