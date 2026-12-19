; SPDX-License-Identifier: AGPL-3.0-or-later
Unicode true
!include "MUI2.nsh"
Name "Always Delicious With Sona"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\Programs\Sona Recipe"
RequestExecutionLevel user
SetCompressor /SOLID lzma
!define UKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\SonaRecipe"
!define MUI_ICON "${SRC}/resources/app/icon.ico"
!insertmacro MUI_PAGE_LICENSE "${SRC}/LICENSE-SONA-RECIPE.txt"
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\SonaRecipe.exe"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
Section
  SetOutPath "$INSTDIR"
  File /r "${SRC}/*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  Delete "$SMPROGRAMS\Sona Recipe.lnk"
  Delete "$DESKTOP\Sona Recipe.lnk"
  CreateShortcut "$SMPROGRAMS\Always Delicious With Sona.lnk" "$INSTDIR\SonaRecipe.exe" "" "$INSTDIR\resources\app\icon.ico"
  CreateShortcut "$DESKTOP\Always Delicious With Sona.lnk" "$INSTDIR\SonaRecipe.exe" "" "$INSTDIR\resources\app\icon.ico"
  WriteRegStr HKCU "${UKEY}" "DisplayName" "Always Delicious With Sona"
  WriteRegStr HKCU "${UKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UKEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
SectionEnd
Section "Uninstall"
  Delete "$SMPROGRAMS\Always Delicious With Sona.lnk"
  Delete "$DESKTOP\Always Delicious With Sona.lnk"
  RMDir /r "$LOCALAPPDATA\Programs\Sona Recipe"
  DeleteRegKey HKCU "${UKEY}"
SectionEnd
