import base64
import json
import os
import re
import sys

from dotenv import load_dotenv
from groq import Groq

load_dotenv()

img_path = sys.argv[1]
with open(img_path, "rb") as f:
    b64 = base64.b64encode(f.read()).decode()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

SYSTEM = (
    "Sen belediye altyapi fotograf analistisin. "
    "Yalnizca JSON don. "
    '{"sceneSummary":"fotografta ne var","suggestedCategory":"tam kategori adi","severityHint":"low|medium|high"}'
)
USER = (
    "Fotograftaki belediye sorununu siniflandir. "
    "Kategoriler: Elektrik, Su & Kanalizasyon, Yol & Kaldırım, Temizlik, Park & Bahçe. "
    "Kirli boru veya tesisat = Su & Kanalizasyon."
)

response = client.chat.completions.create(
    model="qwen/qwen3.6-27b",
    messages=[
        {"role": "system", "content": SYSTEM},
        {
            "role": "user",
            "content": [
                {"type": "text", "text": USER},
                {"type": "image_url", "image_url": {"url": f"data:image/png;base64,{b64}"}},
            ],
        },
    ],
    max_completion_tokens=512,
    temperature=0.1,
    extra_body={"chat_template_kwargs": {"enable_thinking": False}},
)

raw = response.choices[0].message.content or ""
print("RAW:", raw)
match = re.search(r"\{[\s\S]*\}", raw)
if match:
    print("PARSED:", json.loads(match.group(0)))
