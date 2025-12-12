# PowerShell script to create desktop shortcut for Fisk
# Run this script once to create the shortcut

$WshShell = New-Object -ComObject WScript.Shell

# Get paths
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$DesktopPath = [Environment]::GetFolderPath("Desktop")
$StartMenuPath = [Environment]::GetFolderPath("StartMenu") + "\Programs"

# Create Desktop shortcut for browser version
$ShortcutPath = Join-Path $DesktopPath "Fisk.lnk"
$Shortcut = $WshShell.CreateShortcut($ShortcutPath)
$Shortcut.TargetPath = "cmd.exe"
$Shortcut.Arguments = "/c `"cd /d `"$ScriptDir`" && npm run dev`""
$Shortcut.WorkingDirectory = $ScriptDir
$Shortcut.Description = "Fisk - Smart Todo Manager"
$Shortcut.WindowStyle = 7  # Minimized
$Shortcut.Save()

Write-Host "Created desktop shortcut: $ShortcutPath" -ForegroundColor Green

# Create Desktop shortcut for Electron version
$ShortcutPathElectron = Join-Path $DesktopPath "Fisk (Electron).lnk"
$ShortcutElectron = $WshShell.CreateShortcut($ShortcutPathElectron)
$ShortcutElectron.TargetPath = "cmd.exe"
$ShortcutElectron.Arguments = "/c `"cd /d `"$ScriptDir`" && npm run dev:electron`""
$ShortcutElectron.WorkingDirectory = $ScriptDir
$ShortcutElectron.Description = "Fisk - Smart Todo Manager (Electron)"
$ShortcutElectron.WindowStyle = 7  # Minimized
$ShortcutElectron.Save()

Write-Host "Created desktop shortcut: $ShortcutPathElectron" -ForegroundColor Green

# Create Start Menu shortcut
$StartMenuShortcut = Join-Path $StartMenuPath "Fisk.lnk"
$Shortcut2 = $WshShell.CreateShortcut($StartMenuShortcut)
$Shortcut2.TargetPath = "cmd.exe"
$Shortcut2.Arguments = "/c `"cd /d `"$ScriptDir`" && npm run dev`""
$Shortcut2.WorkingDirectory = $ScriptDir
$Shortcut2.Description = "Fisk - Smart Todo Manager"
$Shortcut2.WindowStyle = 7
$Shortcut2.Save()

Write-Host "Created Start Menu shortcut: $StartMenuShortcut" -ForegroundColor Green

Write-Host ""
Write-Host "Shortcuts created successfully!" -ForegroundColor Cyan
Write-Host "You can now launch Fisk from your Desktop or Start Menu." -ForegroundColor Cyan
Write-Host ""
Write-Host "Press any key to exit..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
