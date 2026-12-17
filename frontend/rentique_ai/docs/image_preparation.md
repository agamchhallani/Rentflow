# Image preparation and training

Your existing pipeline is in `tools_image_pipeline\` (unchanged; originals are only read). It already does: recursive scan,
format/dimension/corruption checks, exact + near-duplicate groups, stable image IDs, `manifest.csv`, contact sheets,
a browser labelling app with resume, and a duplicate-aware train/val/test split.

```powershell
cd C:\Rentique_AI
python -m pip install -r requirements.txt
cd tools_image_pipeline
python 01_scan_images.py --images-dir "C:\Path\To\Your\Images"
python 02_make_contact_sheets.py
python 03_label_app.py            # label in the browser; Ctrl+C to stop; resumes
python 04_validate_and_split.py   # writes workspace\dataset\train.csv val.csv test.csv
cd ..
# CPU torch: python -m pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu (see root requirements.txt)
python scripts\train_image.py --dataset-dir C:\Rentique_AI\tools_image_pipeline\workspace\dataset
```
Notes
- Splits are by duplicate/near-duplicate group, so look-alikes never leak between train and test.
- `train_image.py` skips categories with fewer than `--min-train` (default 20) training images and lists them. Expect weak results for small classes; look at `reports\image_eval.json` per-class numbers, not just accuracy.
- Only **confirmed** labels are used. AI suggestions are never treated as ground truth. Pretrained ImageNet weights download from download.pytorch.org on first run.
- Check licences before using images you did not photograph yourself.
