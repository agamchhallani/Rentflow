# Model evaluation (measured 2026-10-21; raw JSON in reports\)

## Text classifier (LL Bean labels)
StratifiedGroupKFold(5) grouped by itemid, out-of-fold predictions. 216 rows / 153 items / 28 classes (25 single-item classes excluded from evaluation).
| | accuracy | macro-F1 |
|---|---|---|
| Model | 0.694 | 0.575 |
| Most-frequent baseline | 0.042 | 0.005 |
Caveats: tiny sample; per-class numbers in `reports\text_eval.json` rest on very few items. Says nothing about Rentique categories.
Scores are raw model scores, NOT calibrated probabilities; with ~50 classes they are low even for correct answers (e.g. "Women's Trail Running Shoes" -> Shoes at 0.22), so the default review threshold (0.5) flags most predictions. Tune thresholds on your own labelled data.

## Price estimators (GroupKFold(5) by product name)
| | rows | median abs % error | MAE | baseline (median price) median % error |
|---|---|---|---|---|
| Furniture (EGP, unverified) | 1,886 | 33% | 1,580 | 66% |
| Electronics (INR) | 8,800 | 26% | 1,746 | 60% |
These are errors on **retail list prices of scraped products**. They say nothing about rental-price accuracy.

## Image classifier, demand, recommender
Image: not evaluated (no images). Demand and recommender: behaviour tests on synthetic data only; there is no accuracy to report because no real events or interactions were available.

## Tests run
`python -m unittest discover -s tests` -> 19 tests OK: demand gates/trends/forecast gating/missing signals, recommender availability+budget+unapproved exclusion, price parsing, text grouped-eval guard + mapping rules, API auth (401/503), input validation (400), image sniffing (415) and size limit (413), graceful model-missing (503 + manual fallback), corrections. Not tested: image model, a real browser/frontend, your database.
