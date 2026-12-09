# Rentique local image pipeline (Windows 11)

Everything runs on your PC. Your original images are only READ - never renamed, moved,
edited or deleted. All outputs go to the `workspace\` folder next to these scripts.
Your Rentique application is not touched. No model is trained.

Keep this folder OUTSIDE your Rentique app and OUTSIDE your image folder,
e.g. `C:\Rentique_dataset_prep`.

## Setup (once)
```powershell
cd C:\Rentique_dataset_prep
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\00_check_environment.ps1
# only if Python is missing:
winget install -e --id Python.Python.3.12      # then close and reopen PowerShell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```
Optional, for iPhone HEIC photos: `python -m pip install pillow-heif`

## Every time you open a new PowerShell window
```powershell
cd C:\Rentique_dataset_prep
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

## Steps
```powershell
python 01_scan_images.py --images-dir "C:\Path\To\Your\Images"   # scan + manifest (omit the option and it will ask)
python 02_make_contact_sheets.py                                 # thumbnails + contact sheets
python 03_label_app.py                                           # label in your browser (Ctrl+C to stop)
python 04_validate_and_split.py                                  # only AFTER labelling
```
Do not end the path with a backslash inside quotes (write `"C:\Images"`, not `"C:\Images\"`).
