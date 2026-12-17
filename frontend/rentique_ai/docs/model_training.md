# Model training

**Text** (`scripts\train_text.py`): TF-IDF word 1-2grams + char 3-5grams, class-balanced Logistic Regression.
Takes any CSV with title/description/category. Use `--group` (e.g. itemid) so variants of one product stay together.
The shipped run used `productsclassified.csv` (247 rows, 170 items, 53 LL Bean classes). 25 classes with a single item cannot be
evaluated and are reported as skipped; they are still learned in the final model. LL Bean labels are NOT Rentique categories.
To get a real Rentique classifier: export your own listings (title, description, category) and train on that, or collect owner
corrections (`data\corrections.csv`, written by `/v1/corrections`) and retrain on them.

**Image** (`scripts\train_image.py`): MobileNetV3-Large (ImageNet), head trained 5 epochs then whole network fine-tuned 5 epochs,
class-weighted loss, best validation-loss checkpoint, test split used once. Not run in the authoring environment.

**Price** (`scripts\train_price.py`): Ridge on TF-IDF + numeric features, target = price (log scale inside the model).
Furniture: exact duplicate rows removed, rate==0 treated as "unrated". Electronics: target `actual_price` (list price);
`discount_price` excluded to avoid leakage. Both are retail-price estimators.

**Demand / Recommender**: no training. Demand weights are in `demand.WEIGHTS` and are editable assumptions, not learned values.
