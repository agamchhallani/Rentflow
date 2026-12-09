r"""Train + evaluate the text classifier.
  python scripts\train_text.py --csv data\productsclassified.csv --title name --desc fulldescription --label Classification --group itemid
Your own listings (title, description, category) work with the defaults.
"""
import argparse, json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from rentique_ai import text_classifier as tc, config

ap = argparse.ArgumentParser()
ap.add_argument("--csv", required=True); ap.add_argument("--title", default="title")
ap.add_argument("--desc", default="description"); ap.add_argument("--label", default="category")
ap.add_argument("--group", default=None, help="column identifying the same product (prevents leakage)")
ap.add_argument("--out", default=str(config.ROOT / "reports" / "text_eval.json"))
a = ap.parse_args()
df = tc.load_labelled(a.csv, a.title, a.desc, a.label, a.group)
print(f"{len(df)} rows, {df.label.nunique()} labels, {df.group.nunique()} groups")
rep = tc.evaluate(df)
Path(a.out).parent.mkdir(parents=True, exist_ok=True)
Path(a.out).write_text(json.dumps(rep, indent=2), encoding="utf-8")
print(json.dumps({k: v for k, v in rep.items() if k != "per_class"}, indent=2))
p = tc.train_and_save(df, config.models_dir(), {"source_file": Path(a.csv).name, "eval": rep.get("model")})
print("saved", p)
