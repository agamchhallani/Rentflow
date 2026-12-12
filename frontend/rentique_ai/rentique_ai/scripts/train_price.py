r"""python scripts\train_price.py --kind furniture --csv data\Furniture_Price_Prediction.csv
   python scripts\train_price.py --kind electronics --csv data\electronics_product.csv"""
import argparse, json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from rentique_ai import price, config
ap = argparse.ArgumentParser(); ap.add_argument("--kind", choices=list(price.SPECS), required=True); ap.add_argument("--csv", required=True)
a = ap.parse_args()
rep = price.train_and_save(a.kind, a.csv, config.models_dir())
out = config.ROOT / "reports" / f"price_{a.kind}_eval.json"; out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(rep, indent=2)); print(json.dumps(rep, indent=2))
