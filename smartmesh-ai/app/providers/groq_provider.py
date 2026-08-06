import json
import re

from groq import Groq

from app import config

TEXT_MODEL = config.GROQ_MODEL or "llama-3.3-70b-versatile"
VISION_MODEL = (config.GROQ_VISION_MODEL or "").strip() or "llama-3.2-90b-vision-preview"

ROAD_KEYWORDS = (
    "yol", "kaldırım", "kaldirim", "asfalt", "çukur", "cukur", "çatlak", "catlak",
    "kırık zemin", "kirik zemin", "bordür", "bordur",
)
WATER_KEYWORDS = (
    "boru", "su kaçağı", "su kacagi", "kanalizasyon", "musluk", "atık su", "ati su",
    "su akıyor", "su akiyor", "foseptik", "su birik", "patlak boru",
)
ELECTRIC_KEYWORDS = (
    "elektrik", "lamba", "direk", "kablo", "aydınlatma", "aydinlatma", "trafo",
)
CLEANING_KEYWORDS = ("çöp", "cop", "koku", "konteyner", "temizlik", "pislik")
PARK_KEYWORDS = ("park", "ağaç", "agac", "bahçe", "bahce", "çim", "cim", "bank")

HIGH_PRIORITY_KEYWORDS = (
    "patla", "patlak", "akan", "taşkın", "taskin", "acil", "tehlike", "can güven",
    "trafik engeli", "devril", "çökmüş", "cokmus", "derin çukur", "derin cukur",
    "aktif kaçak", "su birikintisi", "sel", "elektrik kaçağı",
)
LOW_PRIORITY_KEYWORDS = (
    "hafif", "küçük", "kucuk", "estetik", "leke", "boya", "çizik", "cizik", "minör", "minor",
)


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


def _combined_text(*parts: str) -> str:
    return " ".join(str(p or "") for p in parts).lower()


def _has_any(text: str, keywords: tuple[str, ...]) -> bool:
    return any(keyword in text for keyword in keywords)


def _find_category(categories: list[dict], fragment: str) -> dict | None:
    fragment_lower = fragment.lower()
    for category in categories:
        if fragment_lower in category["name"].lower():
            return category
    return None


def _is_weak_text(title: str, description: str) -> bool:
    combined = f"{title} {description}".strip()
    if len(combined) < 12:
        return True
    tokens = re.findall(r"[a-zA-ZçğıöşüÇĞİÖŞÜ0-9]{2,}", combined)
    return len(tokens) < 2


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


def _call_groq(*, client: Groq, model: str, system_prompt: str, user_content, max_tokens: int = 500) -> dict | None:
    completion = client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_content},
        ],
        temperature=0.1,
        max_tokens=max_tokens,
        response_format={"type": "json_object"},
    )

    return _parse_json_response(completion.choices[0].message.content)


def _build_category_prompt(categories: list[dict]) -> str:
    lines = []
    for category in categories:
        line = f"- {category['name']}"
        if category.get("description"):
            line += f": {category['description']}"
        lines.append(line)
    return "\n".join(lines)


def _analyze_image_with_vision(
    client: Groq,
    *,
    image_base64: str,
    image_mime_type: str,
    categories: list[dict],
) -> dict | None:
    """Adım 1: Yalnızca fotoğrafı detaylı analiz et."""
    system_prompt = "\n".join(
        [
            "Sen belediye altyapı fotoğraf analistisin. Fotoğraftaki sorunu Türkçe ve somut tarif et.",
            "Varsayılan 'orta' deme; hasarın ciddiyetini fotoğrafa göre değerlendir.",
            "Yanıt JSON:",
            "{",
            '  "sceneSummary": "<fotoğrafta ne görüyorsun>",',
            '  "damageType": "<hasar türü: boru patlaması, çukur, kırık kaldırım vb.>",',
            '  "visibleElements": ["<nesne1>", "<nesne2>"],',
            '  "suggestedCategory": "<aşağıdaki kategorilerden en uygun tam ad>",',
            '  "severityHint": "low|medium|high",',
            '  "confidence": "low|medium|high"',
            "}",
            "",
            "Kategoriler:",
            _build_category_prompt(categories),
        ]
    )

    user_content = [
        {
            "type": "text",
            "text": "Bu fotoğraftaki belediye altyapı sorununu analiz et. Su, boru, yol, elektrik, çöp veya park unsuru var mı dikkatle incele.",
        },
        {
            "type": "image_url",
            "image_url": {
                "url": f"data:{image_mime_type or 'image/jpeg'};base64,{image_base64}",
            },
        },
    ]

    for model in dict.fromkeys([VISION_MODEL, "llama-3.2-11b-vision-preview"]):
        try:
            parsed = _call_groq(
                client=client,
                model=model,
                system_prompt=system_prompt,
                user_content=user_content,
                max_tokens=400,
            )
            if parsed and parsed.get("sceneSummary"):
                print(f"[SmartMesh AI / Groq] Görsel analiz başarılı ({model}).")
                return parsed
        except Exception as error:
            print(f"[SmartMesh AI / Groq] Görsel analiz hatası ({model}): {error}")

    return None


def _decide_with_text_model(
    client: Groq,
    *,
    title: str,
    description: str,
    adress_text: str,
    categories: list[dict],
    image_analysis: dict | None,
) -> dict | None:
    """Adım 2: Metin + görsel bulgularını birleştirerek nihai karar ver."""
    has_image = image_analysis is not None
    weak_text = _is_weak_text(title, description)

    system_prompt = "\n".join(
        [
            f"Sen {config.NAME}'sın. Vatandaş bildirimini kategorize et ve öncelik belirle.",
            "",
            "Kurallar:",
            "- Metin ile görsel analiz çelişiyorsa görsel analize güven.",
            "- Metin zayıfsa kararı görsel analize dayandır.",
            "- Öncelik için 'medium' varsayma; hasar ciddiyetine göre high/medium/low seç.",
            "- high: patlayan/akan su, derin çukur, trafik veya can güvenliği riski",
            "- medium: standart altyapı arızası, günlük yaşamı etkiler",
            "- low: küçük, kozmetik, acil olmayan",
            "",
            "JSON yanıt:",
            "{",
            '  "textInsight": "<metin bulgusu>",',
            '  "imageInsight": "<görsel bulgusu özeti>",',
            '  "conflict": true/false,',
            '  "categoryName": "<tam kategori adı>",',
            '  "priority": "low|medium|high",',
            '  "reason": "<1-2 cümle gerekçe>"',
            "}",
            "",
            "Kategoriler:",
            _build_category_prompt(categories),
        ]
    )

    image_block = ""
    if image_analysis:
        image_block = json.dumps(image_analysis, ensure_ascii=False)

    user_lines = [
        f"Başlık: {title}",
        f"Açıklama: {description}",
        f"Adres: {adress_text}",
        f"Görsel analiz sonucu: {image_block or 'yok'}",
    ]
    if weak_text:
        user_lines.append("Not: Metin zayıf; görsel analiz birincil kaynak.")
    if has_image:
        user_lines.append("Not: Görseldeki hasar türüne göre kategori ve öncelik belirle.")

    return _call_groq(
        client=client,
        model=TEXT_MODEL,
        system_prompt=system_prompt,
        user_content="\n".join(user_lines),
        max_tokens=450,
    )


def _refine_text_only_category(parsed: dict, *, title: str, description: str, categories: list[dict]) -> dict:
    text = _combined_text(title, description)
    refined = {**parsed}

    if _has_any(text, ROAD_KEYWORDS) and not _has_any(text, WATER_KEYWORDS):
        road_cat = _find_category(categories, "Yol")
        if road_cat:
            refined["categoryName"] = road_cat["name"]
    elif _has_any(text, WATER_KEYWORDS):
        water_cat = _find_category(categories, "Su")
        if water_cat:
            refined["categoryName"] = water_cat["name"]
    elif _has_any(text, ELECTRIC_KEYWORDS):
        electric_cat = _find_category(categories, "Elektrik")
        if electric_cat:
            refined["categoryName"] = electric_cat["name"]
    elif _has_any(text, CLEANING_KEYWORDS):
        cleaning_cat = _find_category(categories, "Temizlik")
        if cleaning_cat:
            refined["categoryName"] = cleaning_cat["name"]
    elif _has_any(text, PARK_KEYWORDS):
        park_cat = _find_category(categories, "Park")
        if park_cat:
            refined["categoryName"] = park_cat["name"]

    return refined


def _refine_priority(
    parsed: dict,
    *,
    title: str,
    description: str,
    category_name: str,
    image_analysis: dict | None,
) -> str:
    image_text = ""
    if image_analysis:
        image_text = _combined_text(
            image_analysis.get("sceneSummary"),
            image_analysis.get("damageType"),
            " ".join(image_analysis.get("visibleElements") or []),
            image_analysis.get("severityHint"),
        )

    blob = _combined_text(
        title,
        description,
        parsed.get("reason"),
        parsed.get("imageInsight"),
        parsed.get("textInsight"),
        image_text,
        category_name,
    )

    severity_hint = str((image_analysis or {}).get("severityHint") or "").lower()
    if severity_hint == "high":
        return "high"
    if severity_hint == "low":
        return "low"

    if _has_any(blob, HIGH_PRIORITY_KEYWORDS):
        return "high"
    if _has_any(blob, LOW_PRIORITY_KEYWORDS):
        return "low"

    cat = category_name.lower()
    if ("su" in cat or "kanal" in cat) and _has_any(blob, ("patla", "patlak", "akan", "kaçak", "akıyor", "birikint")):
        return "high"
    if ("yol" in cat or "kaldırım" in cat) and _has_any(blob, ("derin", "büyük", "buyuk", "geniş", "genis", "trafik")):
        return "high"
    if "elektrik" in cat and _has_any(blob, ("kopuk kablo", "yanık", "kıvılcım", "devrilmiş direk")):
        return "high"
    if "temizlik" in cat and _has_any(blob, ("dağınık", "daginik", "taşmış", "tasms")):
        return "medium"

    ai_priority = _normalize_priority(parsed.get("priority"))
    if ai_priority != "medium":
        return ai_priority

    # AI sürekli medium döndürüyorsa kategoriye göre yükselt
    if ("su" in cat or "kanal" in cat) and _has_any(blob, ("boru", "su", "kanal")):
        return "high" if _has_any(blob, ("patla", "akan", "kaçak")) else "medium"
    if "yol" in cat or "kaldırım" in cat:
        return "medium"

    return ai_priority


def _compose_reason(parsed: dict, image_analysis: dict | None) -> str:
    reason = str(parsed.get("reason") or "").strip()
    image_insight = str(parsed.get("imageInsight") or "").strip()
    if not image_insight and image_analysis:
        image_insight = str(image_analysis.get("sceneSummary") or "").strip()

    if reason and image_insight and parsed.get("conflict"):
        return f"{reason} Görsel: {image_insight}"
    if reason:
        return reason
    if image_insight:
        return image_insight
    return "AI analizi tamamlandı."


def _format_result(
    parsed: dict,
    categories: list[dict],
    *,
    title: str,
    description: str,
    has_image: bool,
    image_analysis: dict | None = None,
) -> dict:
    working = {**parsed}

    if not has_image:
        working = _refine_text_only_category(
            working,
            title=title,
            description=description,
            categories=categories,
        )
    elif image_analysis and image_analysis.get("suggestedCategory"):
        matched_image_cat = _match_category(image_analysis.get("suggestedCategory"), categories)
        if matched_image_cat and (_is_weak_text(title, description) or working.get("conflict")):
            working["categoryName"] = matched_image_cat["name"]

    matched = _match_category(working.get("categoryName"), categories)
    ai_category = matched["name"] if matched else str(working.get("categoryName") or "").strip() or "Genel"
    ai_priority = _refine_priority(
        working,
        title=title,
        description=description,
        category_name=ai_category,
        image_analysis=image_analysis,
    )

    return {
        "source": config.NAME,
        "engine": "groq",
        "category": ai_category,
        "priority": ai_priority,
        "priorityLabel": config.PRIORITY_LABELS.get(ai_priority, "Orta"),
        "categoryId": matched["id"] if matched else None,
        "reason": _compose_reason(working, image_analysis),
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

    client = Groq(api_key=config.GROQ_API_KEY)
    has_image = bool(image_base64)

    if has_image:
        image_analysis = _analyze_image_with_vision(
            client,
            image_base64=image_base64,
            image_mime_type=image_mime_type or "image/jpeg",
            categories=categories,
        )

        parsed = _decide_with_text_model(
            client,
            title=title,
            description=description,
            adress_text=adress_text,
            categories=categories,
            image_analysis=image_analysis,
        )

        if parsed:
            if image_analysis and not parsed.get("imageInsight"):
                parsed["imageInsight"] = str(image_analysis.get("sceneSummary") or "")
            return _format_result(
                parsed,
                categories,
                title=title,
                description=description,
                has_image=True,
                image_analysis=image_analysis,
            )

        if image_analysis:
            fallback = {
                "categoryName": image_analysis.get("suggestedCategory"),
                "priority": image_analysis.get("severityHint") or "medium",
                "imageInsight": image_analysis.get("sceneSummary"),
                "reason": str(image_analysis.get("damageType") or image_analysis.get("sceneSummary") or ""),
                "conflict": False,
                "textInsight": "",
            }
            return _format_result(
                fallback,
                categories,
                title=title,
                description=description,
                has_image=True,
                image_analysis=image_analysis,
            )

        print("[SmartMesh AI / Groq] Görsel analiz başarısız; metin analizine geçiliyor.")

    parsed = _decide_with_text_model(
        client,
        title=title,
        description=description,
        adress_text=adress_text,
        categories=categories,
        image_analysis=None,
    )
    if not parsed:
        print("[SmartMesh AI / Groq] Metin analizi başarısız.")
        return None

    return _format_result(
        parsed,
        categories,
        title=title,
        description=description,
        has_image=False,
        image_analysis=None,
    )
