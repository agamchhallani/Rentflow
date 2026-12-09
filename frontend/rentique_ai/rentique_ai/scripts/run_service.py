r"""python scripts\run_service.py   (reads .env). For production use waitress: python -m waitress --listen=127.0.0.1:8001 rentique_ai.service:create_app --call"""
import os, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from rentique_ai.service import create_app
create_app().run(host=os.environ.get("RENTIQUE_AI_HOST", "127.0.0.1"), port=int(os.environ.get("RENTIQUE_AI_PORT", "8001")))
