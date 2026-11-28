@echo off
REM Shared environment for the launch scripts: Android SDK, adb, Node and Java checks.
REM Called with "call scripts\_env.bat": variables are set in the caller's environment.

if not defined ANDROID_HOME set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"
if not exist "%ANDROID_HOME%\platform-tools\adb.exe" (
  echo [ERREUR] SDK Android introuvable dans "%ANDROID_HOME%".
  echo          Installez Android Studio : https://developer.android.com/studio
  echo          ou definissez la variable ANDROID_HOME.
  exit /b 1
)
set "ANDROID_SDK_ROOT=%ANDROID_HOME%"

REM Put the SDK adb first so another adb on the PATH (e.g. Touch Portal's) is never used.
set "PATH=%ANDROID_HOME%\platform-tools;%ANDROID_HOME%\emulator;%PATH%"

where node >nul 2>nul
if errorlevel 1 (
  echo [ERREUR] Node.js est introuvable. Installez-le : https://nodejs.org
  exit /b 1
)

if not defined JAVA_HOME (
  where java >nul 2>nul
  if errorlevel 1 (
    echo [ERREUR] Java 17 est introuvable. Installez-le : https://adoptium.net
    exit /b 1
  )
)

pushd "%~dp0.."
if not exist node_modules (
  echo Installation des dependances npm...
  call npm install
  if errorlevel 1 (
    popd
    exit /b 1
  )
)
popd
exit /b 0
