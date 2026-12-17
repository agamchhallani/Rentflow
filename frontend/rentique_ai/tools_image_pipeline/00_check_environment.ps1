# Rentique - environment check (read-only; installs nothing, changes nothing)
# Run from PowerShell:   .\00_check_environment.ps1
Write-Host "=== Rentique environment check ===" -ForegroundColor Cyan
Write-Host ("Windows : " + [System.Environment]::OSVersion.VersionString)
Write-Host ("Folder  : " + (Get-Location))

$pythonCmd = $null
if (Get-Command py -ErrorAction SilentlyContinue) {
    $v = (& py --version 2>&1) | Out-String
    if ($v -match "Python 3") { $pythonCmd = "py"; Write-Host "Python  : $($v.Trim())  (via 'py')" -ForegroundColor Green }
}
if (-not $pythonCmd -and (Get-Command python -ErrorAction SilentlyContinue)) {
    $v = (& python --version 2>&1) | Out-String
    if ($v -match "Python 3") { $pythonCmd = "python"; Write-Host "Python  : $($v.Trim())  (via 'python')" -ForegroundColor Green }
}
if (-not $pythonCmd) {
    Write-Host "Python  : NOT FOUND (the Microsoft Store shortcut does not count)" -ForegroundColor Red
    Write-Host "  Install it with:  winget install -e --id Python.Python.3.12"
    Write-Host "  (or download from https://www.python.org/downloads/ and tick 'Add python.exe to PATH')."
    Write-Host "  Then CLOSE and reopen PowerShell and run this check again."
    exit 1
}

$ver = (& $pythonCmd -c "import sys; print('%d.%d' % sys.version_info[:2])").Trim()
if ([version]$ver -lt [version]"3.9") { Write-Host "Python $ver is old; please install 3.10 or newer." -ForegroundColor Yellow }

$pip = (& $pythonCmd -m pip --version 2>&1) | Out-String
if ($pip -match "pip \d") { Write-Host "pip     : OK" -ForegroundColor Green } else { Write-Host "pip     : missing -> run: $pythonCmd -m ensurepip --upgrade" -ForegroundColor Red }

$pil = (& $pythonCmd -c "import PIL; print(PIL.__version__)" 2>&1) | Out-String
if ($pil -match "^\d") { Write-Host "Pillow  : $($pil.Trim())" -ForegroundColor Green }
else { Write-Host "Pillow  : not installed (the next setup step installs it)" -ForegroundColor Yellow }

if (Test-Path ".venv\Scripts\python.exe") { Write-Host "venv    : .venv exists" -ForegroundColor Green }
else { Write-Host "venv    : not created yet (recommended - see README step 3)" -ForegroundColor Yellow }

Write-Host "`nIf Python shows green, continue with README step 3." -ForegroundColor Cyan
