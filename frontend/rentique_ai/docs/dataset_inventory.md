# Rentique dataset inventory

Generated from the uploaded files by `ai_data_prep/profile_datasets.py` (rerunnable, read-only).
Date of inspection: 2026-10-21. Source files were not modified.

**Not yet inspected:** the Rentique application code/database and the local image folder
(not accessible). Nothing below describes them.

**Licensing:** none of the files contains licence or attribution information. All appear to be
scraped from commercial retail sites (see "Source"). Redistribution/commercial-use rights are
UNVERIFIED. Confirm provenance and terms before using them in production or committing them to GitHub.

## Summary

| File | Rows | Source (from URLs) | Real category labels? | Prices | Suitable for |
|---|---|---|---|---|---|
| productsclassified.csv | 247 (170 unique itemid) | llbean.com | Yes, 53 classes, LL Bean taxonomy | none | Limited text-classifier prototype on LL Bean classes only |
| productsfull.csv | 25,123 (3,438 unique itemid) | llbean.com | No | none | Unlabelled text; only after a label link is established |
| productsfull2.csv | 24,714 (3,438 unique itemid) | llbean.com | No | none | Same as above (duplicate subset of productsfull) |
| ecommerce_dataset.csv | 1,000 | amazon/noon/aliexpress/jumia/ebay (URLs) | 10 categories, subcategory empty | USD/AED/EGP mixed | Pipeline/test fixtures only (looks synthetic) |
| electronics_product.csv | 9,600 | amazon.in | One category only | INR strings (₹) | Experimental retail-price analysis |
| Furniture_Price_Prediction.csv | 2,000 | jumia.com.eg | None | Currency not stated (likely EGP, unverified) | Experimental retail-price analysis |
| dict.csv | 7,881 | n/a | n/a | n/a | Label vocabulary only (see below) |
| e-commerce-sales-forecast.ipynb | 205 cells | UK online retailer data (not supplied) | n/a | n/a | Method reference only |

## Findings per file

### productsclassified.csv
- Columns: colorname, desc2, description, fit, fitinfo, fulldescription, itemid, name, url, Classification. No missing values.
- 77 rows repeat an itemid (colour variants of the same item); 7 duplicate names. Split by `itemid` to avoid leakage.
- 53 classes; 42 have fewer than 5 rows. Largest: Jackets 30, Shirts 27, Shoes 23, Boots 18, Bags 16. Typo class "Wacthes" (1 row).
- Classes are LL Bean apparel/outdoor types. Only about 9 rows (Tables, Chairs, Cabinets, Couches) are furniture-like and 1 is Bicycles.
  Most Rentique categories (e.g. Musical Instruments, Medical Equipment, Baby Products, Event & Wedding Items) have no examples.
- One itemid carries more than one distinct label (needs review).
- Do not force these labels into Rentique categories.

### productsfull.csv / productsfull2.csv
- Same 9 columns as productsclassified, minus the label. No images column, no prices.
- productsfull2 is exactly productsfull minus 409 rows that have a missing `name`; all other values in shared rows are identical.
- `itemid` is stored as a stringified list; 7,841 rows have `[]` (no usable ID).
- Every productsclassified row exists in both files (matched on url). This is the only cross-file link: it is by `url`; no other dataset shares an identifier.

### ecommerce_dataset.csv
- 1,000 rows, 21 columns. `subcategory` is entirely empty; `price_original`/`discount_pct` missing for 716; `rating_score` missing for 204.
- Categories: Beauty 135, Sports 127, Food 121, Home 120, Fashion 115, Electronics 113, Toys 80, Automotive 78, Garden 57, Books 54.
- Mixed currencies: USD 600, AED 200, EGP 200. Do not compare `price_current` across currencies.
- Signs it is synthetic: only 10 distinct description sentences; `first_image` URLs use the reserved `.example` domain (not real images); `scraped_at` spans only 2026-03-14 to 2026-03-28 with a unique timestamp per row; names such as "Shell Wireless Dash Camera".
- Do not use it to report real-world model accuracy.

### electronics_product.csv
- 9,600 rows. One `main_category` ("tv, audio & cameras") and one `sub_category` ("All Electronics"), so it cannot train a category classifier.
- Prices are strings with ₹ and thousands separators (`₹14,999`); ratings and rating counts are strings. 95 missing ratings, 484 missing `discount_price`, 70 missing `actual_price`.
- 800 duplicate product names. `image` holds Amazon CDN URLs; they were not checked here (no external network access).
- Prices are retail INR (symbol-based inference), not rental prices.

### Furniture_Price_Prediction.csv
- 2,000 rows: furniture (name), type, url, rate, delivery, sale, price. 75 exact duplicate rows (and 75 duplicate URLs); 39 missing prices.
- `type` appears to hold a brand/seller, not a furniture type. `rate` is 0 for 81% of rows (likely "unrated", not a zero rating). `sale` is a percentage string.
- Many names have missing dimension numbers ("Size x cm"), so some attributes were stripped from the text.
- Currency is not stated; the domain is jumia.com.eg (EGP likely, unverified). Prices are retail, not rental.

### dict.csv
- 7,881 rows × 2 columns, **no header row** (a default read silently consumes the first row as a header; the profiler handles this).
- Format is machine ID (`/m/...`, `/g/...`) to label text, consistent with Google Knowledge Graph / Open Images-style class names. This is a vocabulary list with no images or products. Provenance unconfirmed.

### e-commerce-sales-forecast.ipynb
- Notebook of a public-style UK online-retailer transaction analysis (541,909 rows in its own text). The data file it loads (`../input/ecommerce-data/data.csv`) was **not supplied**, so it cannot be re-run, and its saved outputs cannot be reproduced here.
- Needs catboost, shap, GPyOpt, seaborn; it uses APIs that fail on current libraries (`np.float`, `Series.dt.week`, `sns.distplot`).
- Some features use statistics computed on the full dataset, including the validation period. That is potential leakage and should not be copied as-is.
- It models retail unit sales per product-day. It is not rental demand. Useful as a reference for: cleaning rules, daily aggregation, `TimeSeriesSplit`, and baseline-vs-model comparison.

## Image matching
The datasets have no images beyond remote URLs (and the ecommerce URLs are not real). No link between your local image files and these CSVs can be assumed. If any local images were downloaded from the electronics `image` URLs, that could be verified by the user.

## Suitability by planned feature

| Feature | Verdict |
|---|---|
| Image classifier | No dataset here supplies images. Depends entirely on your local images and your confirmed labels. |
| Text classifier (Rentique categories) | No file has Rentique labels. Options: labels from your own listings, or manual labelling. productsclassified supports only a limited prototype on LL Bean classes. |
| Demand Radar | No demand data in any file. The notebook is retail sales. Needs the app's own event data. |
| Recommender | Needs your catalogue and availability. These CSVs are retail catalogues, not rental inventory. |
| Price analysis | Furniture and electronics are feasible as clearly-labelled experimental retail-price estimators (EGP and INR, separate models). |

## Open items
1. Application code and database schema (Phase 1).
2. Local image folder and confirmed labels.
3. Licence/provenance of each dataset.
4. Currency of the furniture file.
5. Whether the app records searches, views, wishlists, rental requests and bookings.
