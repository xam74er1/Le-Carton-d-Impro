@echo off
REM Launch menu for Le Carton d'Impro (double-click). Menu texts are French (user-facing).
setlocal EnableDelayedExpansion
chcp 65001 >nul
cd /d "%~dp0"
title Le Carton d'Impro

call scripts\_env.bat
if errorlevel 1 (
  pause
  exit /b 1
)

:menu
cls
echo.
echo  =============================================
echo    Le Carton d'Impro - lancement
echo  =============================================
echo.
echo   1. Apercu dans le navigateur
echo   2. Telephone USB - mode developpement (rechargement a chaud)
echo   3. Emulateur Android
echo   4. Compiler et installer l'APK sur le telephone (sans PC ensuite)
echo   5. Connecter un telephone en Wi-Fi
echo   6. Diagnostic (Node, Java, SDK, appareils)
echo   7. Nettoyer et regenerer le dossier android
echo   8. Verifier le code (types, lint, tests)
echo   0. Quitter
echo.
set "CHOICE="
set /p "CHOICE=Votre choix : "

if "%CHOICE%"=="1" goto :web
if "%CHOICE%"=="2" goto :usb
if "%CHOICE%"=="3" goto :emulator
if "%CHOICE%"=="4" goto :apk
if "%CHOICE%"=="5" goto :wifi
if "%CHOICE%"=="6" goto :diag
if "%CHOICE%"=="7" goto :clean
if "%CHOICE%"=="8" goto :check
if "%CHOICE%"=="0" exit /b 0
goto :menu

:web
echo.
echo Ouverture dans le navigateur (Ctrl+C pour arreter)...
call npm run web
pause
goto :menu

:usb
call :checkDevice
if errorlevel 1 goto :menu
echo.
echo Compilation de l'application de developpement puis demarrage de Metro (Ctrl+C pour arreter)...
REM Lets the phone reach Metro through the USB cable.
adb reverse tcp:8081 tcp:8081 >nul 2>nul
call npm run android:dev
pause
goto :menu

:emulator
echo.
set "AVD="
for /f "delims=" %%a in ('emulator -list-avds 2^>nul') do if not defined AVD set "AVD=%%a"
if not defined AVD (
  echo Aucun emulateur trouve. Creez-en un dans Android Studio :
  echo   More Actions ^> Virtual Device Manager ^> Create device.
  pause
  goto :menu
)
echo Demarrage de l'emulateur !AVD!...
start "" emulator -avd "!AVD!"
adb wait-for-device
call npm run android:emulator
pause
goto :menu

:apk
call :checkDevice
if errorlevel 1 (
  echo.
  set "GO="
  set /p "GO=Compiler quand meme l'APK sans l'installer ? (o/n) : "
  if /i not "!GO!"=="o" goto :menu
)
call scripts\build-android.bat
pause
goto :menu

:wifi
echo.
echo Sur le telephone : Options pour developpeurs ^> Debogage sans fil ^> Associer avec un code.
set "PAIR="
set /p "PAIR=Adresse IP:port d'association (ex. 192.168.1.20:37099) : "
if defined PAIR adb pair !PAIR!
set "CONN="
set /p "CONN=Adresse IP:port de connexion (ecran Debogage sans fil) : "
if defined CONN adb connect !CONN!
adb devices
pause
goto :menu

:diag
echo.
echo --- Node ---
node -v
echo --- Java ---
java -version 2>&1
echo --- SDK Android ---
echo ANDROID_HOME=%ANDROID_HOME%
echo --- adb utilise (le premier doit etre celui du SDK) ---
where adb
echo --- Appareils ---
adb devices -l
pause
goto :menu

:clean
echo.
call npm run prebuild:clean
pause
goto :menu

:check
echo.
call npm run check
pause
goto :menu

REM ---------------------------------------------------------------
REM :checkDevice - returns errorlevel 0 when one authorized device is connected.
:checkDevice
adb start-server >nul 2>nul
set "DEVICES=0"
set "UNAUTHORIZED=0"
for /f "skip=1 tokens=1,2" %%a in ('adb devices') do (
  if "%%b"=="device" set /a DEVICES+=1
  if "%%b"=="unauthorized" set /a UNAUTHORIZED+=1
)
if !UNAUTHORIZED! GTR 0 (
  echo.
  echo [!] Telephone non autorise : acceptez l'invite "Autoriser le debogage USB ?"
  echo     sur le telephone ^(cochez "Toujours autoriser"^), puis reessayez.
  pause
  exit /b 1
)
if !DEVICES! EQU 0 (
  echo.
  echo [!] Aucun telephone detecte. A faire une seule fois :
  echo     1. Parametres ^> A propos du telephone ^> touchez 7 fois "Numero de build".
  echo     2. Options pour developpeurs ^> activez "Debogage USB".
  echo     3. Branchez le cable et acceptez "Autoriser le debogage USB ?".
  echo     Xiaomi : activez aussi "Installer via USB".
  pause
  exit /b 1
)
exit /b 0
