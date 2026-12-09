import pandas as pd
from pathlib import Path
from rentique_ai import text_classifier as tc
from rentique_ai import config

csv_path = Path("datasets/productsclassified.csv")

df = pd.read_csv(csv_path)

# Combine the available product text fields
df["rentique_title"] = df["name"].fillna("").astype(str)
df["rentique_description"] = (
    df["description"].fillna("").astype(str) + " " +
    df["fit"].fillna("").astype(str) + " " +
    df["fitinfo"].fillna("").astype(str) + " " +
    df["fulldescription"].fillna("").astype(str)
)

df["rentique_label"] = df["Classification"].fillna("").astype(str)
df["rentique_group"] = df["itemid"].fillna("").astype(str)

df = df[
    (df["rentique_title"].str.strip() != "") &
    (df["rentique_label"].str.strip() != "") &
    (df["rentique_group"].str.strip() != "")
].copy()

print("Usable rows:", len(df))
print("Unique categories:", df["rentique_label"].nunique())
print("Sample categories:", df["rentique_label"].value_counts().head(15).to_dict())

labelled = tc.load_labelled(
    df,
    "rentique_title",
    "rentique_description",
    "rentique_label",
    "rentique_group"
)

report = tc.evaluate(labelled)
print("Evaluation:", report)

saved = tc.train_and_save(
    labelled,
    config.models_dir(),
    {"source_file": csv_path.name, "eval": report.get("model")}
)
print("TRAINING RESULT:", saved)
