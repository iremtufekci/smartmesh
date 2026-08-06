import json
import re

from groq import Groq

from app import config

TEXT_MODEL = config.GROQ_MODEL or "llama-3.3-70b-versatile"


def _normalize_priority(value: str | None) -> str:
    priority = str(value or "medium").lower()
    if priority in ("low", "medium", "high"):
        return priority
    return "medium"


def _match_category(category_name: str | None, categories: list[dict]) -> dict | None:
    normalized = str(category_name or "").strip().lower()
    if not normalized:
        return None

    for category in categories:
        if category["name"].lower() == normalized:
            return category

    for category in categories:
        name = category["name"].lower()
        if normalized in name or name in normalized:
            return category

    return None


def _build_category_prompt(categories: list[dict]) -> str:
    lines = []
    for category in categories:
        line = f"- {category['name']}"
        if category.get("description"):
            line += f": {category['description']}"
        lines.append(line)
    return "\n".join(lines)


def _parse_json_response(raw_content: str | None) -> dict | None:
    if not raw_content:
        return None

    try:
        return json.loads(raw_content)
    except json.JSONDecodeError:
        match = re.search(r"\{[\s\S]*\}", raw_content)
        if not match:
            return None
        try:
            return json.loads(match.group(0))
        except json.JSONDecodeError:
            return None


def _build_system_prompt(categories: list[dict]) -> str:
    return "\n".join(
        [
            f"Sen {config.NAME}'sın — SmartMesh belediye altyapı platformunun yapay zeka motorusun.",
            "Vatandaş bildiriminin başlık, açıklama, adres ve varsa fotoğraf bilgisini inceleyerek kategori ve öncelik belirle.",
            "Her bildirimi içeriğine göre ayrı değerlendir; varsayılan olarak Elektrik veya Orta seçme.",
            "Başlık/açıklama anlamsız veya çok kısaysa kararı öncelikle fotoğrafa göre ver.",
            'Yanıtını yalnızca geçerli JSON olarak ver:',
            '{"categoryName":"<listeden tam kategori adı>","priority":"low|medium|high","reason":"<kısa gerekçe Türkçe>"}',
            "",
            "Kategori ipuçları (görsel ve metin birlikte değerlendir):",
            "- Su & Kanalizasyon: boru patlaması, su kaçağı, kanalizasyon, atık su, musluk, sel, su birikintisi",
            "- Elektrik: sokak lambası, kablo, trafo, direk, aydınlatma arızası, elektrik direği",
            "- Yol & Kaldırım: çukur, asfalt kırığı, kaldırım hasarı, yol çökmesi",
            "- Temizlik: çöp, koku, çöp konteyneri",
            "- Park & Bahçe: ağaç, çim, park mobilyası, oyun alanı",
            "",
            "Öncelik kriterleri:",
            "- high: can/güvenlik riski, trafik engeli, aktif su/elektrik kaçağı, acil müdahale",
            "- medium: günlük yaşamı etkileyen fakat acil olmayan arızalar",
            "- low: estetik, küçük bakım, düşük etkili sorunlar",
            "",
            "Kategoriler (yalnızca bunlardan birini seç):",
            _build_category_prompt(categories),
        ]
    )


def _build_user_text(*, title: str, description: str, adress_text: str, has_image: bool) -> str:
    lines = [
        f"Başlık: {title}",
        f"Açıklama: {description}",
        f"Adres: {adress_text}",
    ]
    if has_image:
        lines.append(
            "Not: Vatandaş fotoğraf yükledi. Fotoğraftaki boru, su, kanalizasyon, yol hasarı, "
            "elektrik direği gibi görsel ipuçlarına öncelik ver; metin yetersizse görsele güven."
        )
    elif len(f"{title} {description}".strip()) < 12:
        lines.append(
            "Not: Metin çok kısa; mümkün olduğunca adres ve bağlamdan en mantıklı kategoriyi seç."
        )
    return "\n".join(lines)


def _call_groq(*, client: Groq, model: str, system_prompt: str, user_content) -> dict | None:
    completion = client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_content},
        ],
        temperature=0.2,
        max_tokens=300,
        response_format={"type": "json_object"},
    )

    raw = completion.choices[0].message.content
    return _parse_json_response(raw)


def _format_result(parsed: dict, categories: list[dict]) -> dict:
    matched = _match_category(parsed.get("categoryName"), categories)
    ai_category = matched["name"] if matched else str(parsed.get("categoryName") or "").strip() or "Genel"
    ai_priority = _normalize_priority(parsed.get("priority"))

    return {
        "source": config.NAME,
        "engine": "groq",
        "category": ai_category,
        "priority": ai_priority,
        "priorityLabel": config.PRIORITY_LABELS.get(ai_priority, "Orta"),
        "categoryId": matched["id"] if matched else None,
        "reason": str(parsed.get("reason") or "").strip(),
        "aiCategory": ai_category,
        "aiPriority": ai_priority,
    }


def analyze_issue_with_groq(
    *,
    title: str,
    description: str,
    adress_text: str,
    categories: list[dict],
    image_base64: str | None = None,
    image_mime_type: str | None = "image/jpeg",
) -> dict | None:
    if not config.GROQ_API_KEY:
        print("[SmartMesh AI / Groq] GROQ_API_KEY tanımlı değil.")
        return None

    if not categories:
        print("[SmartMesh AI / Groq] Kategori listesi boş.")
        return None

    has_image = bool(image_base64)
    client = Groq(api_key=config.GROQ_API_KEY)
    system_prompt = _build_system_prompt(categories)
    user_text = _build_user_text(
        title=title,
        description=description,
        adress_text=adress_text,
        has_image=has_image,
    )

    vision_model = (config.GROQ_VISION_MODEL or "").strip()

    if has_image and vision_model:
        user_content = [
            {"type": "text", "text": user_text},
            {
                "type": "image_url",
                "image_url": {
                    "url": f"data:{image_mime_type or 'image/jpeg'};base64,{image_base64}",
                },
            },
        ]

        try:
            parsed = _call_groq(
                client=client,
                model=vision_model,
                system_prompt=system_prompt,
                user_content=user_content,
            )
            if parsed:
                return _format_result(parsed, categories)
        except Exception as error:
            print(f"[SmartMesh AI / Groq] Vision modeli başarısız, metin modeline geçiliyor: {error}")

    try:
        parsed = _call_groq(
            client=client,
            model=TEXT_MODEL,
            system_prompt=system_prompt,
            user_content=user_text,
        )
        if not parsed:
            print("[SmartMesh AI / Groq] Yanıt JSON olarak ayrıştırılamadı.")
            return None
        return _format_result(parsed, categories)
    except Exception as error:
        print(f"[SmartMesh AI / Groq] Analiz hatası: {error}")
        return None
