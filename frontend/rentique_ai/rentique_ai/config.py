import math, os
from pathlib import Path
try:
    from dotenv import load_dotenv
    load_dotenv()
except Exception:  # python-dotenv optional
    pass

ROOT = Path(__file__).resolve().parent.parent

def models_dir() -> Path:
    return (ROOT / os.environ.get("RENTIQUE_AI_MODELS_DIR", "models")).resolve()

def api_key() -> str:
    return os.environ.get("RENTIQUE_AI_API_KEY", "")

def max_upload_bytes() -> int:
    try:
        mb = float(os.environ.get("RENTIQUE_AI_MAX_UPLOAD_MB", "8"))
        if not math.isfinite(mb) or mb <= 0:
            mb = 8.0
    except (TypeError, ValueError):
        mb = 8.0
    return max(1024, int(mb * 1024 * 1024))

def category_map_path() -> Path:
    return (ROOT / os.environ.get("RENTIQUE_AI_CATEGORY_MAP", "config/category_map.json")).resolve()
