Unicode true
!include "MUI2.nsh"
!include "FileFunc.nsh"
!include "LogicLib.nsh"

!ifndef APP_VERSION
  !define APP_VERSION "0.0.0"
!endif
!define PRODUCT "ALG-FASTLOCK"
!define PUBLISHER "ALG Studio"
!define APP_URL "https://github.com/waelsamir28/alg-fast-look"
!define UNINSTALL_KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\${PRODUCT}"
!define STARTUP_KEY "Software\Microsoft\Windows\CurrentVersion\Run"
!define APP_DIR "$LOCALAPPDATA\Programs\${PRODUCT}"

Name "${PRODUCT} ${APP_VERSION}"
Caption "${PRODUCT} Setup"
OutFile "..\dist\ALG-FASTLOCK-Setup.exe"
InstallDir "${APP_DIR}"
InstallDirRegKey HKCU "${UNINSTALL_KEY}" "InstallLocation"
RequestExecutionLevel user
SetCompressor /SOLID lzma
SetDatablockOptimize on
ShowInstDetails show
ShowUnInstDetails show

; Cairo is used when present; Windows substitutes its standard UI font when it is not.
!define MUI_FONT "Cairo"
!define MUI_FONTSIZE 9
!define MUI_BGCOLOR "0B1020"
!define MUI_TEXTCOLOR "E5E7EB"
!define MUI_ICON "..\public\assets\app.ico"
!define MUI_HEADERIMAGE
!define MUI_HEADERIMAGE_RIGHT
!define MUI_HEADERIMAGE_BITMAP "assets\header.bmp"
!define MUI_WELCOMEFINISHPAGE_BITMAP "assets\welcome.bmp"
!define MUI_UNICON "..\public\assets\app.ico"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "Welcome to ALG-FASTLOCK Setup"
!define MUI_WELCOMEPAGE_TEXT "This package installs the ALG-FASTLOCK web preview experience for the current Windows user.$\r$\n$\r$\nThis repository currently contains a browser-based demo, not the native Explorer preview handler described on the product concept page."
!define MUI_FINISHPAGE_TITLE "Setup complete"
!define MUI_FINISHPAGE_TEXT "ALG-FASTLOCK has been installed. Use the desktop or Start Menu shortcut to open the local demo in your default browser."
!define MUI_FINISHPAGE_RUN "$SYSDIR\explorer.exe"
!define MUI_FINISHPAGE_RUN_PARAMETERS '"$INSTDIR\index.html"'
!define MUI_FINISHPAGE_RUN_TEXT "Launch ALG-FASTLOCK"
!define MUI_FINISHPAGE_RUN_NOTCHECKED

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

VIProductVersion "${APP_VERSION}.0"
VIAddVersionKey /LANG=${LANG_ENGLISH} "ProductName" "ALG-FASTLOCK"
VIAddVersionKey /LANG=${LANG_ENGLISH} "ProductVersion" "${APP_VERSION}"
VIAddVersionKey /LANG=${LANG_ENGLISH} "CompanyName" "ALG Studio"
VIAddVersionKey /LANG=${LANG_ENGLISH} "FileDescription" "ALG-FASTLOCK Setup"
VIAddVersionKey /LANG=${LANG_ENGLISH} "LegalCopyright" "Copyright ALG Studio"

Section "ALG-FASTLOCK files (required)" SEC_MAIN
  SectionIn RO
  SetOutPath "$INSTDIR"
  File /r "..\dist\*.*"
  File "..\public\assets\app.ico"

  CreateDirectory "$SMPROGRAMS\ALG-FASTLOCK"
  CreateShortcut "$SMPROGRAMS\ALG-FASTLOCK\ALG-FASTLOCK.lnk" "$INSTDIR\index.html" "" "$INSTDIR\app.ico" 0
  WriteUninstaller "$INSTDIR\Uninstall.exe"

  WriteRegStr HKCU "${UNINSTALL_KEY}" "DisplayName" "ALG-FASTLOCK ${APP_VERSION}"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "DisplayVersion" "${APP_VERSION}"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "Publisher" "${PUBLISHER}"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "DisplayIcon" "$INSTDIR\app.ico"
  WriteRegStr HKCU "${UNINSTALL_KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${UNINSTALL_KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINSTALL_KEY}" "NoRepair" 1
  WriteRegStr HKCU "${UNINSTALL_KEY}" "URLInfoAbout" "${APP_URL}"
SectionEnd

Section /o "Create a desktop shortcut" SEC_DESKTOP
  CreateShortcut "$DESKTOP\ALG-FASTLOCK.lnk" "$INSTDIR\index.html" "" "$INSTDIR\app.ico" 0
SectionEnd

Section /o "Launch at Windows sign-in (current user)" SEC_STARTUP
  WriteRegStr HKCU "${STARTUP_KEY}" "ALG-FASTLOCK" '"$SYSDIR\explorer.exe" "$INSTDIR\index.html"'
SectionEnd

Function .onInit
  SectionSetFlags ${SEC_DESKTOP} 1
FunctionEnd

LangString DESC_SEC_MAIN ${LANG_ENGLISH} "Install the ALG-FASTLOCK preview files and register the uninstaller."
LangString DESC_SEC_DESKTOP ${LANG_ENGLISH} "Create a desktop shortcut (selected by default)."
LangString DESC_SEC_STARTUP ${LANG_ENGLISH} "Open the local demo automatically when this Windows user signs in."
!insertmacro MUI_FUNCTION_DESCRIPTION_BEGIN
  !insertmacro MUI_DESCRIPTION_TEXT ${SEC_MAIN} $(DESC_SEC_MAIN)
  !insertmacro MUI_DESCRIPTION_TEXT ${SEC_DESKTOP} $(DESC_SEC_DESKTOP)
  !insertmacro MUI_DESCRIPTION_TEXT ${SEC_STARTUP} $(DESC_SEC_STARTUP)
!insertmacro MUI_FUNCTION_DESCRIPTION_END

Section "Uninstall"
  Delete "$DESKTOP\ALG-FASTLOCK.lnk"
  Delete "$SMPROGRAMS\ALG-FASTLOCK\ALG-FASTLOCK.lnk"
  RMDir "$SMPROGRAMS\ALG-FASTLOCK"
  DeleteRegValue HKCU "${STARTUP_KEY}" "ALG-FASTLOCK"
  DeleteRegKey HKCU "${UNINSTALL_KEY}"
  RMDir /r "$INSTDIR"
SectionEnd

Function .onGUIInit
  ; DWM attribute 33 is DWMWA_WINDOW_CORNER_PREFERENCE; value 2 requests DWMWCP_ROUND.
  System::Call 'dwmapi::DwmSetWindowAttribute(p $HWNDPARENT, i 33, *i 2, i 4) i.r0'
FunctionEnd

Function un.onGUIInit
  System::Call 'dwmapi::DwmSetWindowAttribute(p $HWNDPARENT, i 33, *i 2, i 4) i.r0'
FunctionEnd
