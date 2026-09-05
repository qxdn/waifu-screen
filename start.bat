@echo off
rem ============================================================
rem  Waifu Screen launcher
rem  How it works: Chrome/Edge --kiosk fullscreen lands on the
rem  display that contains the --window-position coordinates.
rem  Coordinates are auto-detected via PowerShell: among all
rem  non-primary screens, pick the one with the widest aspect
rem  ratio (the "long bar" touch screen).
rem ============================================================
setlocal enabledelayedexpansion

rem ====== Tunables ======
rem kiosk = fullscreen kiosk (Alt+F4 to quit).
rem For an F11-exitable fullscreen use: set "FULLSCREEN_MODE=--start-fullscreen"
set "FULLSCREEN_MODE=--kiosk"
rem To pin a display manually, uncomment (format: X,Y):
rem set "MANUAL_POS=0,1600"

rem ====== 1. Find browser (Chrome first, then Edge) ======
set "BROWSER="
for %%P in (
  "%ProgramFiles%\Google\Chrome\Application\chrome.exe"
  "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
  "%LocalAppData%\Google\Chrome\Application\chrome.exe"
  "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
  "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
) do (
  if not defined BROWSER if exist %%P set "BROWSER=%%~P"
)
if not defined BROWSER (
  echo [ERROR] Chrome or Edge not found. Please install one of them.
  pause
  exit /b 1
)

rem ====== 2. Detect secondary screen coordinates ======
if defined MANUAL_POS (
  set "POS=%MANUAL_POS%"
) else (
  for /f "usebackq tokens=1,2 delims=," %%a in (`powershell -NoProfile -Command "Add-Type -AssemblyName System.Windows.Forms; $all=[System.Windows.Forms.Screen]::AllScreens; $t=$null; foreach($x in $all){ if((-not $x.Primary) -and (($t -eq $null) -or ([double]$x.Bounds.Width/[double]$x.Bounds.Height -gt [double]$t.Bounds.Width/[double]$t.Bounds.Height))){ $t=$x } }; if($t -eq $null){ $t=[System.Windows.Forms.Screen]::PrimaryScreen }; Write-Output ($t.Bounds.X.ToString()+','+$t.Bounds.Y.ToString())"`) do (
    set "POS=%%a,%%b"
  )
)
if not defined POS (
  echo [WARN] Screen detection failed, fallback to primary 0,0
  set "POS=0,0"
)

rem ====== 3. Check build output and launch ======
if not exist "%~dp0dist\index.html" (
  echo [ERROR] dist\index.html not found. Run "bun run build" first.
  pause
  exit /b 1
)
set "PAGE=%~dp0dist\index.html"
set "PAGE=!PAGE:\=/!"

echo Browser: !BROWSER!
echo Screen position: !POS!  (override with MANUAL_POS)
echo Page: file:///!PAGE!
start "" "!BROWSER!" %FULLSCREEN_MODE% --window-position=!POS! --app="file:///!PAGE!"
endlocal
