import os
from dotenv import load_dotenv

load_dotenv()

NAME = "SmartMesh AI"
PROVIDER = "groq"
PORT = int(os.getenv("SMARTMESH_AI_PORT", "8001"))

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
GROQ_VISION_MODEL = os.getenv("GROQ_VISION_MODEL", "meta-llama/llama-4-scout-17b-16e-instruct")

PRIORITY_LABELS = {
    "low": "Düşük",
    "medium": "Orta",
    "high": "Yüksek",
}
