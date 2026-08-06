import base64
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))

from app.providers.groq_provider import analyze_issue_with_groq

CATEGORIES = [
    {"id": 1, "name": "Elektrik", "description": "Elektrik ve sokak aydınlatması sorunları"},
    {"id": 2, "name": "Su & Kanalizasyon", "description": "Su borusu, kanalizasyon ve altyapı arızaları"},
    {"id": 3, "name": "Yol & Kaldırım", "description": "Yol, asfalt ve kaldırım bozulmaları"},
    {"id": 4, "name": "Temizlik", "description": "Çöp, temizlik ve çevre sorunları"},
    {"id": 5, "name": "Park & Bahçe", "description": "Park, bahçe ve yeşil alan bakımı"},
]

img_path = sys.argv[1] if len(sys.argv) > 1 else "../smartmesh-backend/src/uploads/1785831930809-144655100.png"
with open(img_path, "rb") as f:
    b64 = base64.b64encode(f.read()).decode()

result = analyze_issue_with_groq(
    title="sadasd",
    description="dsasd",
    adress_text="Istanbul Kadikoy",
    categories=CATEGORIES,
    image_base64=b64,
    image_mime_type="image/png",
)
print(result)
