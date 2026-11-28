@echo off
REM Builds a standalone release APK (debug-signed, for personal use), copies it to dist\
REM and installs it on the connected phone when one is available.
setlocal
chcp 65001 >nul
call "%~dp0_env.bat"
if errorlevel 1 exit /b 1
cd /d "%~dp0.."

echo.
echo === Compilation de l'APK autonome (release) ===
if not exist android\gradlew.bat (
  call npx expo prebuild -p android --no-install
  if errorlevel 1 goto :fail
)

pushd android
call .\gradlew.bat assembleRelease
if errorlevel 1 (
  popd
  goto :fail
)
popd

set "APK=android\app\build\outputs\apk\release\app-release.apk"
if not exist "%APK%" goto :fail
for /f %%d in ('powershell -NoProfile -Command "Get-Date -Format yyyyMMdd-HHmm"') do set "STAMP=%%d"
if not exist dist mkdir dist
set "OUT=dist\CartonImpro-%STAMP%.apk"
copy /y "%APK%" "%OUT%" >nul

REM Install only when exactly one device is connected and authorized.
adb get-state >nul 2>nul
if errorlevel 1 (
  echo.
  echo Aucun telephone pret : l'APK n'a pas ete installe.
) else (
  echo Installation sur le telephone...
  adb install -r "%OUT%"
  if errorlevel 1 (
    echo [ATTENTION] Installation refusee. Si une autre version est installee, desinstallez-la puis relancez.
  ) else (
    adb shell monkey -p fr.cartonimpro.app -c android.intent.category.LAUNCHER 1 >nul 2>nul
    echo Application installee et lancee : vous pouvez debrancher le cable.
  )
)
echo.
echo APK : %CD%\%OUT%
exit /b 0

:fail
echo.
echo [ERREUR] La compilation a echoue. Lancez l'option 6 du menu (diagnostic) ou l'option 7 (regenerer android).
exit /b 1
