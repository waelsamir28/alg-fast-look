Unicode true
!include "MUI2.nsh"
!include "FileFunc.nsh"
!include "LogicLib.nsh"
!include "StrFunc.nsh"
${StrStr}

!ifndef APP_VERSION
  !define APP_VERSION "0.0.0"
!endif
!define PRODUCT "ALG-FASTLOCK"
!define PUBLISHER "ALG Studio"
!define APP_URL "https://github.com/waelsamir28/alg-fast-look"
!define PREVIEW_CLSID "{4D38E3E1-7B36-4A95-8C58-E3216DCE4B10}"
!define PREVIEW_HANDLER_IID "{8895B1C6-B41F-4C1C-AAED-00AA0044773D}"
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
!define MUI_CUSTOMFUNCTION_GUIINIT "ApplyRoundedCorners"
!define MUI_WELCOMEPAGE_TITLE "Welcome to ALG-FASTLOCK Setup"
!define MUI_WELCOMEPAGE_TEXT "This package installs ALG-FASTLOCK and a .NET 10 Windows Explorer Preview Pane handler for supported image and plain-text files. The Explorer handler requires the x64 .NET 10 Windows Desktop Runtime.$\r$\n$\r$\nThe handler is registered for this Windows user. Select Explorer Preview integration on the Components page; then use Alt+P in File Explorer to show the Preview Pane."
!define MUI_FINISHPAGE_TITLE "Setup complete"
!define MUI_FINISHPAGE_TEXT "ALG-FASTLOCK has been installed. Use the desktop or Start Menu shortcut for the demo, or use Alt+P in File Explorer to preview supported files."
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

!macro RegisterPreviewExtension EXT
  WriteRegStr HKCU "Software\Classes\${EXT}\shellex\${PREVIEW_HANDLER_IID}" "" "${PREVIEW_CLSID}"
!macroend

!macro UnregisterPreviewExtension EXT
  DeleteRegKey HKCU "Software\Classes\${EXT}\shellex\${PREVIEW_HANDLER_IID}"
!macroend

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

Section /o "Enable Explorer Preview Pane handler" SEC_PREVIEW
  WriteRegStr HKCU "Software\Classes\CLSID\${PREVIEW_CLSID}\InprocServer32" "" "$INSTDIR\preview-handler\ALG.FastLock.PreviewHandler.comhost.dll"
  WriteRegStr HKCU "Software\Classes\CLSID\${PREVIEW_CLSID}\InprocServer32" "ThreadingModel" "Apartment"
  WriteRegStr HKCU "Software\Classes\CLSID\${PREVIEW_CLSID}\InprocServer32" "Class" "ALG.FastLock.PreviewHandler.ExplorerPreviewHandler"
  WriteRegStr HKCU "Software\Classes\CLSID\${PREVIEW_CLSID}\InprocServer32" "Assembly" "ALG.FastLock.PreviewHandler, Version=1.1.0.0, Culture=neutral, PublicKeyToken=null"
  WriteRegStr HKCU "Software\Classes\CLSID\${PREVIEW_CLSID}\InprocServer32" "RuntimeVersion" "v4.0.30319"
  WriteRegStr HKCU "Software\Classes\CLSID\${PREVIEW_CLSID}\InprocServer32" "CodeBase" "$INSTDIR\preview-handler\ALG.FastLock.PreviewHandler.dll"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\PreviewHandlers" "${PREVIEW_CLSID}" "ALG-FASTLOCK Explorer Preview Handler"
  !insertmacro RegisterPreviewExtension ".txt"
  !insertmacro RegisterPreviewExtension ".md"
  !insertmacro RegisterPreviewExtension ".markdown"
  !insertmacro RegisterPreviewExtension ".json"
  !insertmacro RegisterPreviewExtension ".xml"
  !insertmacro RegisterPreviewExtension ".csv"
  !insertmacro RegisterPreviewExtension ".log"
  !insertmacro RegisterPreviewExtension ".cs"
  !insertmacro RegisterPreviewExtension ".js"
  !insertmacro RegisterPreviewExtension ".ts"
  !insertmacro RegisterPreviewExtension ".tsx"
  !insertmacro RegisterPreviewExtension ".jsx"
  !insertmacro RegisterPreviewExtension ".css"
  !insertmacro RegisterPreviewExtension ".html"
  !insertmacro RegisterPreviewExtension ".htm"
  !insertmacro RegisterPreviewExtension ".yaml"
  !insertmacro RegisterPreviewExtension ".yml"
  !insertmacro RegisterPreviewExtension ".ini"
  !insertmacro RegisterPreviewExtension ".config"
  !insertmacro RegisterPreviewExtension ".ps1"
  !insertmacro RegisterPreviewExtension ".bat"
  !insertmacro RegisterPreviewExtension ".cmd"
  !insertmacro RegisterPreviewExtension ".py"
  !insertmacro RegisterPreviewExtension ".sql"
  !insertmacro RegisterPreviewExtension ".sh"
  !insertmacro RegisterPreviewExtension ".properties"
  !insertmacro RegisterPreviewExtension ".toml"
  !insertmacro RegisterPreviewExtension ".c"
  !insertmacro RegisterPreviewExtension ".cpp"
  !insertmacro RegisterPreviewExtension ".h"
  !insertmacro RegisterPreviewExtension ".java"
  !insertmacro RegisterPreviewExtension ".png"
  !insertmacro RegisterPreviewExtension ".jpg"
  !insertmacro RegisterPreviewExtension ".jpeg"
  !insertmacro RegisterPreviewExtension ".bmp"
  !insertmacro RegisterPreviewExtension ".gif"
  !insertmacro RegisterPreviewExtension ".tif"
  !insertmacro RegisterPreviewExtension ".tiff"
  !insertmacro RegisterPreviewExtension ".ico"
SectionEnd

Function .onInit
  SetRegView 64
  nsExec::ExecToStack 'dotnet --list-runtimes'
  Pop $0
  Pop $1
  ${StrStr} $2 $1 "Microsoft.WindowsDesktop.App 10."
  StrLen $3 $2
  ${If} $3 == 0
    MessageBox MB_ICONEXCLAMATION|MB_YESNO "Explorer Preview integration needs the x64 .NET 10 Windows Desktop Runtime. Open the official download page now?" IDYES launch_dotnet_runtime
    Goto dotnet_runtime_prompt_done
    launch_dotnet_runtime:
      ExecShell "open" "https://dotnet.microsoft.com/en-us/download/dotnet/10.0"
    dotnet_runtime_prompt_done:
  ${EndIf}
  SectionSetFlags ${SEC_DESKTOP} 1
  SectionSetFlags ${SEC_PREVIEW} 1
FunctionEnd

LangString DESC_SEC_MAIN ${LANG_ENGLISH} "Install the ALG-FASTLOCK preview files and register the uninstaller."
LangString DESC_SEC_DESKTOP ${LANG_ENGLISH} "Create a desktop shortcut (selected by default)."
LangString DESC_SEC_STARTUP ${LANG_ENGLISH} "Open the local demo automatically when this Windows user signs in."
LangString DESC_SEC_PREVIEW ${LANG_ENGLISH} "Register a per-user Explorer Preview Pane handler for supported image and text formats (selected by default)."
!insertmacro MUI_FUNCTION_DESCRIPTION_BEGIN
  !insertmacro MUI_DESCRIPTION_TEXT ${SEC_MAIN} $(DESC_SEC_MAIN)
  !insertmacro MUI_DESCRIPTION_TEXT ${SEC_DESKTOP} $(DESC_SEC_DESKTOP)
  !insertmacro MUI_DESCRIPTION_TEXT ${SEC_PREVIEW} $(DESC_SEC_PREVIEW)
  !insertmacro MUI_DESCRIPTION_TEXT ${SEC_STARTUP} $(DESC_SEC_STARTUP)
!insertmacro MUI_FUNCTION_DESCRIPTION_END

Section "Uninstall"
  SetRegView 64
  DeleteRegKey HKCU "Software\Classes\CLSID\${PREVIEW_CLSID}"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\PreviewHandlers" "${PREVIEW_CLSID}"
  !insertmacro UnregisterPreviewExtension ".txt"
  !insertmacro UnregisterPreviewExtension ".md"
  !insertmacro UnregisterPreviewExtension ".markdown"
  !insertmacro UnregisterPreviewExtension ".json"
  !insertmacro UnregisterPreviewExtension ".xml"
  !insertmacro UnregisterPreviewExtension ".csv"
  !insertmacro UnregisterPreviewExtension ".log"
  !insertmacro UnregisterPreviewExtension ".cs"
  !insertmacro UnregisterPreviewExtension ".js"
  !insertmacro UnregisterPreviewExtension ".ts"
  !insertmacro UnregisterPreviewExtension ".tsx"
  !insertmacro UnregisterPreviewExtension ".jsx"
  !insertmacro UnregisterPreviewExtension ".css"
  !insertmacro UnregisterPreviewExtension ".html"
  !insertmacro UnregisterPreviewExtension ".htm"
  !insertmacro UnregisterPreviewExtension ".yaml"
  !insertmacro UnregisterPreviewExtension ".yml"
  !insertmacro UnregisterPreviewExtension ".ini"
  !insertmacro UnregisterPreviewExtension ".config"
  !insertmacro UnregisterPreviewExtension ".ps1"
  !insertmacro UnregisterPreviewExtension ".bat"
  !insertmacro UnregisterPreviewExtension ".cmd"
  !insertmacro UnregisterPreviewExtension ".py"
  !insertmacro UnregisterPreviewExtension ".sql"
  !insertmacro UnregisterPreviewExtension ".sh"
  !insertmacro UnregisterPreviewExtension ".properties"
  !insertmacro UnregisterPreviewExtension ".toml"
  !insertmacro UnregisterPreviewExtension ".c"
  !insertmacro UnregisterPreviewExtension ".cpp"
  !insertmacro UnregisterPreviewExtension ".h"
  !insertmacro UnregisterPreviewExtension ".java"
  !insertmacro UnregisterPreviewExtension ".png"
  !insertmacro UnregisterPreviewExtension ".jpg"
  !insertmacro UnregisterPreviewExtension ".jpeg"
  !insertmacro UnregisterPreviewExtension ".bmp"
  !insertmacro UnregisterPreviewExtension ".gif"
  !insertmacro UnregisterPreviewExtension ".tif"
  !insertmacro UnregisterPreviewExtension ".tiff"
  !insertmacro UnregisterPreviewExtension ".ico"
  Delete "$DESKTOP\ALG-FASTLOCK.lnk"
  Delete "$SMPROGRAMS\ALG-FASTLOCK\ALG-FASTLOCK.lnk"
  RMDir "$SMPROGRAMS\ALG-FASTLOCK"
  DeleteRegValue HKCU "${STARTUP_KEY}" "ALG-FASTLOCK"
  DeleteRegKey HKCU "${UNINSTALL_KEY}"
  RMDir /r "$INSTDIR"
SectionEnd

Function ApplyRoundedCorners
  ; DWM attribute 33 is DWMWA_WINDOW_CORNER_PREFERENCE; value 2 requests DWMWCP_ROUND.
  System::Call 'dwmapi::DwmSetWindowAttribute(p $HWNDPARENT, i 33, *i 2, i 4) i.r0'
FunctionEnd
