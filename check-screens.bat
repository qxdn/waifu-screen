@echo off
rem List all displays to debug which screen start.bat will pick.
powershell -NoProfile -Command "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.Screen]::AllScreens | ForEach-Object { '{0}  Primary={1}  Pos=({2},{3})  Size={4}x{5}  Aspect={6:N2}' -f $_.DeviceName, $_.Primary, $_.Bounds.X, $_.Bounds.Y, $_.Bounds.Width, $_.Bounds.Height, ([double]$_.Bounds.Width / [double]$_.Bounds.Height) }"
echo.
echo start.bat picks: the non-primary screen with the largest aspect ratio.
pause
