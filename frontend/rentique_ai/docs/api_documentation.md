# HTTP API (service.py)
Server-to-server only. Every call except `/health` needs header `X-API-Key: <RENTIQUE_AI_API_KEY>` (503 if unset, 401 if wrong). Bind to 127.0.0.1 or a private network; never put the key in frontend code. Upload limit `RENTIQUE_AI_MAX_UPLOAD_MB` (default 8). Errors: `{"error": "...", "detail": "..."}`.

| Method + path | Body | Returns |
|---|---|---|
| GET /health | | per-model loaded/unavailable |
| POST /v1/categorize/text | `{"title","description"}` | `source_label`, `rentique_category` (null unless mapped in config\category_map.json), `score`, `alternatives`, `manual_review_recommended` |
| POST /v1/categorize/image | multipart `image` (JPEG/PNG/WEBP, sniffed by content) + optional `title`,`description` | `image` {category, score, alternatives, manual_review_recommended, supported_categories} and/or `text`. 503 `model_unavailable` + fallback if neither model works |
| POST /v1/corrections | `{"title","description","suggested","confirmed","source"}` confirmed must be one of the 21 categories | appends to data\corrections.csv |
| POST /v1/demand/radar | `{"events":[{ts,event_type,category,location,query,results_count}],"window_days":14}` | model_status, data_freshness, signals, categories (+explanations), unfulfilled searches, opportunities, weekday pattern, forecast (or reason it is unavailable) |
| POST /v1/recommend | `{"catalogue":[...approved listings...],"query","category","occasion","location","budget_per_day","start","end","delivery","top_k"}` | results with `reasons`, `bookable_for_requested_dates`, excluded counts |
| POST /v1/price/estimate | `{"kind":"furniture|electronics","name","brand","rate","n_rate","delivery"}` | `estimated_retail_price`, `is_rental_price:false`, currency, typical error |

event_type values: search, view, wishlist, rental_request, booking_completed. Catalogue fields: product_id,title,description,category,rental_price_per_day (owner-set),location,delivery_options,tags,approved,booked_ranges ("2026-11-01..2026-11-03;...").
Availability here is only as good as the `booked_ranges` your backend sends. Re-check at booking time.
