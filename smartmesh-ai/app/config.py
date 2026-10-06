import os
from dotenv import load_dotenv

load_dotenv()

NAME = "SmartMesh AI"
PROVIDER = "groq-text+vision"
PORT = int(os.getenv("SMARTMESH_AI_PORT", "8001"))

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_MODEL = os.getenv("GROQ_MODEL") or "qwen/qwen3.8-27b"
# Boş env değeri vision'ı kapatmasın — fotoğraf analizi için varsayılan model
GROQ_VISION_MODEL = (os.getenv("GROQ_VISION_MODEL") or "").strip() or "qwen/qwen3.8-27b"

PRIORITY_LABELS = {
    "low": "Düşük",
    "medium": "Orta",
    "high": "Yüksek",
}
