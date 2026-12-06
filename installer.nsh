; AhBi_Service_Manager - Custom NSIS Installation Script (v1.1.0)
; Unpacked Multi-File Deployment, Existing Install Prompt, Silent (/S) Mode, and Silent Dual Firewall Rules

!define AHBI_APP_NAME "AhBi_Service_Manager"
!define AHBI_APP_VERSION "1.1.0"

!macro customHeader
  ShowInstDetails show
  ShowUnInstDetails show
!macroend

!macro customInit
  ; Detect any prior installation via Uninstall registry or default Program Files path
  StrCpy $R0 "" ; Existing InstallLocation
  StrCpy $R1 "" ; Existing UninstallString

  ReadRegStr $R1 HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\com.ahbi.servicemanager" "UninstallString"
  ReadRegStr $R0 HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\com.ahbi.servicemanager" "InstallLocation"

  StrCmp $R0 "" 0 _ahbi_init_check_done
  ReadRegStr $R0 HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\AhBiServiceManager" "InstallLocation"
  StrCmp $R0 "" 0 _ahbi_init_check_done

  IfFileExists "$PROGRAMFILES64\AhBi_Service_Manager\AhBi_Service_Manager.exe" 0 _ahbi_init_no_existing
  StrCpy $R0 "$PROGRAMFILES64\AhBi_Service_Manager"

_ahbi_init_check_done:
  StrCmp $R0 "" _ahbi_init_check_uninst
  IfFileExists "$R0\AhBi_Service_Manager.exe" _ahbi_init_found
_ahbi_init_check_uninst:
  StrCmp $R1 "" _ahbi_init_no_existing

_ahbi_init_found:
  ; Silent / Unattended (/S) mode skips interactive prompt and overwrites cleanly
  IfSilent _ahbi_init_stop_procs

  MessageBox MB_YESNOCANCEL|MB_ICONQUESTION "기존 ${AHBI_APP_NAME}가 이미 설치되어 있습니다.$\r$\n경로: $R0$\r$\n$\r$\n[예(Y)] 기존 버전을 먼저 삭제한 뒤 새로 설치합니다.$\r$\n[아니오(N)] 기존 설치 위에 덮어쓰기 설치합니다.$\r$\n[취소] 설치를 중단합니다." IDYES _ahbi_init_uninstall_first IDNO _ahbi_init_stop_procs
  Abort

_ahbi_init_uninstall_first:
  nsExec::ExecToStack '"$SYSDIR\taskkill.exe" /F /IM AhBi_Service_Manager.exe /T'
  Pop $R2
  Pop $R3
  nsExec::ExecToStack '"$SYSDIR\taskkill.exe" /F /IM ahbiyout_core.exe /T'
  Pop $R2
  Pop $R3

  StrCmp $R1 "" _ahbi_init_manual_clean
  ExecWait '$R1 /S _?=$R0'
_ahbi_init_manual_clean:
  StrCmp $R0 "" _ahbi_init_no_existing
  RMDir /r "$R0\resources"
  RMDir /r "$R0\modules"
  Delete "$R0\AhBi_Service_Manager.exe"
  Goto _ahbi_init_no_existing

_ahbi_init_stop_procs:
  nsExec::ExecToStack '"$SYSDIR\taskkill.exe" /F /IM AhBi_Service_Manager.exe /T'
  Pop $R2
  Pop $R3
  nsExec::ExecToStack '"$SYSDIR\taskkill.exe" /F /IM ahbiyout_core.exe /T'
  Pop $R2
  Pop $R3

_ahbi_init_no_existing:
!macroend

!macro customInstall
  DetailPrint "============================================================"
  DetailPrint "  ${AHBI_APP_NAME} v${AHBI_APP_VERSION} - UNPACKED MULTI-FILE INSTALL"
  DetailPrint "============================================================"
  DetailPrint "Target Installation Folder: $INSTDIR"

  ; 1. Create required runtime directories (No unnecessary docs or portable packages)
  DetailPrint "[1/4] Creating runtime directories..."
  CreateDirectory "$INSTDIR\bin"
  CreateDirectory "$INSTDIR\Logs"
  CreateDirectory "$INSTDIR\Backups"

  ; Clean up any obsolete portable/module binaries or documentation from prior versions
  RMDir /r "$INSTDIR\modules"
  Delete "$INSTDIR\*.md"
  Delete "$INSTDIR\*.txt"
  Delete "$INSTDIR\AhBi_Service_Manager-Portable*.exe"

  ; 2. Resolve main executable & sidecar
  DetailPrint "[2/4] Verifying Unpacked Application Files..."
  StrCpy $0 "$INSTDIR\${AHBI_APP_NAME}.exe"
  IfFileExists $0 _ahbi_have_exe 0
  StrCpy $0 "$INSTDIR\${APP_EXECUTABLE_FILENAME}"
_ahbi_have_exe:
  DetailPrint "  -> Main Executable: $0"

  IfFileExists "$INSTDIR\ahbiyout_core.exe" 0 _ahbi_skip_core_move
    CopyFiles /SILENT "$INSTDIR\ahbiyout_core.exe" "$INSTDIR\bin\ahbiyout_core.exe"
    Delete "$INSTDIR\ahbiyout_core.exe"
_ahbi_skip_core_move:

  ; 3. Register Windows Firewall Rules silently (both Base Name and Versioned Name)
  DetailPrint "[3/4] Registering Windows Firewall rules silently..."
  nsExec::ExecToStack '"$SYSDIR\netsh.exe" advfirewall firewall delete rule name="${AHBI_APP_NAME}"'
  Pop $R2
  Pop $R3
  nsExec::ExecToStack '"$SYSDIR\netsh.exe" advfirewall firewall delete rule name="${AHBI_APP_NAME} v${AHBI_APP_VERSION}"'
  Pop $R2
  Pop $R3

  nsExec::ExecToStack '"$SYSDIR\netsh.exe" advfirewall firewall add rule name="${AHBI_APP_NAME}" dir=in action=allow program="$0" enable=yes profile=any'
  Pop $R2
  Pop $R3
  nsExec::ExecToStack '"$SYSDIR\netsh.exe" advfirewall firewall add rule name="${AHBI_APP_NAME}" dir=out action=allow program="$0" enable=yes profile=any'
  Pop $R2
  Pop $R3

  nsExec::ExecToStack '"$SYSDIR\netsh.exe" advfirewall firewall add rule name="${AHBI_APP_NAME} v${AHBI_APP_VERSION}" dir=in action=allow program="$0" enable=yes profile=any'
  Pop $R2
  Pop $R3
  nsExec::ExecToStack '"$SYSDIR\netsh.exe" advfirewall firewall add rule name="${AHBI_APP_NAME} v${AHBI_APP_VERSION}" dir=out action=allow program="$0" enable=yes profile=any'
  Pop $R2
  Pop $R3

  ; Register uninstall metadata fallback key
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\com.ahbi.servicemanager" "InstallLocation" "$INSTDIR"

  ; 4. Create Desktop and Start Menu Shortcuts
  DetailPrint "[4/4] Creating Desktop & Start Menu Shortcuts..."
  CreateShortCut "$DESKTOP\${AHBI_APP_NAME}.lnk" "$0" "" "$0" 0
  CreateDirectory "$SMPROGRAMS\${AHBI_APP_NAME}"
  CreateShortCut "$SMPROGRAMS\${AHBI_APP_NAME}\${AHBI_APP_NAME}.lnk" "$0" "" "$0" 0

  DetailPrint "============================================================"
  DetailPrint "  [SUCCESS] ${AHBI_APP_NAME} v${AHBI_APP_VERSION} installed."
  DetailPrint "============================================================"
!macroend

!macro customUnInstall
  DetailPrint "Cleaning up ${AHBI_APP_NAME}..."
  nsExec::ExecToStack '"$SYSDIR\taskkill.exe" /F /IM AhBi_Service_Manager.exe /T'
  Pop $R2
  Pop $R3
  nsExec::ExecToStack '"$SYSDIR\taskkill.exe" /F /IM ahbiyout_core.exe /T'
  Pop $R2
  Pop $R3

  nsExec::ExecToStack '"$SYSDIR\netsh.exe" advfirewall firewall delete rule name="${AHBI_APP_NAME}"'
  Pop $R2
  Pop $R3
  nsExec::ExecToStack '"$SYSDIR\netsh.exe" advfirewall firewall delete rule name="${AHBI_APP_NAME} v${AHBI_APP_VERSION}"'
  Pop $R2
  Pop $R3

  Delete "$DESKTOP\${AHBI_APP_NAME}.lnk"
  RMDir /r "$SMPROGRAMS\${AHBI_APP_NAME}"
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\modules"
  RMDir /r "$INSTDIR\bin"
  RMDir /r "$INSTDIR\Logs"
  RMDir /r "$INSTDIR\Backups"
  DetailPrint "Cleanup completed."
!macroend
