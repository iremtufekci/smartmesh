import os
from dotenv import load_dotenv

load_dotenv()

NAME = "SmartMesh AI"
PROVIDER = "groq"
PORT = int(os.getenv("SMARTMESH_AI_PORT", "8001"))

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_MODEL = os.getenv("GROQ_MODEL") or "llama-3.3-70b-versatile"
# Boş env değeri vision'ı kapatmasın — fotoğraf analizi için varsayılan model
GROQ_VISION_MODEL = (os.getenv("GROQ_VISION_MODEL") or "").strip() or "llama-3.2-90b-vision-preview"

PRIORITY_LABELS = {
    "low": "Düşük",
    "medium": "Orta",
    "high": "Yüksek",
}
