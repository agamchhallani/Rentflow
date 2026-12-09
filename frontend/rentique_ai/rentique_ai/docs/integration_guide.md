# Integration guide (you wire this in)

1. Run the service next to your backend (`python scripts\run_service.py`), set `RENTIQUE_AI_API_KEY` in both places.
2. **Listing form flow**: after the owner picks an image, your *backend* (not the browser) forwards the file + title/description to
   `POST /v1/categorize/image`. Show the suggestion; owner confirms or edits; save the listing through your existing endpoint with the
   owner's final category; send `POST /v1/corrections` when it differs from the suggestion. Keep your normal approval workflow.
3. If the service returns 503/timeouts, hide the suggestion and let the owner choose. Use a short timeout (e.g. 5 s).
4. **Text labels**: create `config\category_map.json`, e.g. `{"Tables": "Furniture"}`, only for mappings you have checked. Unmapped labels return `rentique_category: null`.
5. **Demand Radar**: log events in your DB (search with result count, view, wishlist, rental request, completed booking, with timestamp/category/location). Query them and POST to `/v1/demand/radar`. Render `model_status`, `kind` and `explanation` fields so viewers can see what is observed vs. a score vs. missing. Show `forecast` only when `status == "ok"`.
6. **Recommendations**: POST your approved listings (+ their booked date ranges and owner rental prices) with the user's filters.
7. Price estimates are retail experiments: do not show as rental prices.
8. Production: run with waitress behind your reverse proxy; keep `.env`, `models\`, `data\` out of git; never serve model files publicly.
