import json
import re

from groq import Groq

from app import config

TEXT_MODEL = config.GROQ_MODEL or "llama-3.3-70b-versatile"

ROAD_KEYWORDS = (
    "yol", "kaldırım", "kaldirim", "asfalt", "çukur", "cukur", "çatlak", "catlak",
    "kırık zemin", "kirik zemin", "bordür", "bordur",
)
WATER_KEYWORDS = (
    "boru", "su kaçağı", "su kacagi", "kanalizasyon", "musluk", "atık su", "ati su",
    "su akıyor", "su akiyor", "foseptik", "su birik",
)
ELECTRIC_KEYWORDS = (
    "elektrik", "lamba", "direk", "kablo", "aydınlatma", "aydinlatma", "trafo",
)
CLEANING_KEYWORDS = ("çöp", "cop", "koku", "konteyner", "temizlik", "pislik")
PARK_KEYWORDS = ("park", "ağaç", "agac", "bahçe", "bahce", "çim", "cim", "bank")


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


def _refine_text_only_result(
    parsed: dict,
    *,
    title: str,
    description: str,
    categories: list[dict],
) -> dict:
    """Yalnızca metin analizinde hafif ipucu düzeltmesi."""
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


def _build_system_prompt(categories: list[dict], *, has_image: bool) -> str:
    lines = [
        f"Sen {config.NAME}'sın — SmartMesh belediye altyapı platformunun yapay zeka motorusun.",
        "Görev: vatandaş bildirimini doğru kategoriye ve önceliğe ayır.",
        "",
        "Analiz kuralları:",
        "1. Başlık, açıklama ve adres metnini ayrı değerlendir.",
    ]

    if has_image:
        lines.extend(
            [
                "2. Fotoğrafı ayrı değerlendir; görseldeki nesne/hasar türünü tanımla.",
                "3. Metin ile fotoğraf çelişiyorsa (vatandaş yanlış yazmış olabilir) nihai kararı FOTOĞRAFA göre ver.",
                "4. Metin anlamsız, test veya alakasızsa fotoğrafa güven.",
                "5. Metin ve fotoğraf uyumluysa ikisini birlikte kullan; güveni artır.",
            ]
        )
    else:
        lines.extend(
            [
                "2. Fotoğraf yok; başlık ve açıklamaya göre karar ver.",
                "3. Metin belirsizse adres bağlamını da dikkate al.",
            ]
        )

    lines.extend(
        [
            "6. Aşağıdaki listeden yalnızca TEK bir kategori seç (tam adıyla).",
            "7. Öncelik: high / medium / low — içeriğe göre tutarlı belirle.",
            "",
            'Yanıtını yalnızca geçerli JSON olarak ver:',
            "{",
            '  "textInsight": "<metinden çıkardığın kısa bulgu>",',
            '  "imageInsight": "<fotoğraftan çıkardığın kısa bulgu veya fotoğraf yoksa boş string>",',
            '  "conflict": <metin ve görsel çelişiyorsa true, değilse false>,',
            '  "categoryName": "<listeden tam kategori adı>",',
            '  "priority": "low|medium|high",',
            '  "reason": "<nihai karar gerekçesi Türkçe, 1-2 cümle>"',
            "}",
            "",
            "Kategori ayırma rehberi:",
            "- Elektrik: sokak lambası, kablo, trafo, direk, aydınlatma arızası",
            "- Su & Kanalizasyon: boru patlaması, su kaçağı, kanalizasyon, akan su, musluk, atık su",
            "- Yol & Kaldırım: çukur, çatlak/bozuk asfalt, kırık kaldırım, bordür, zemin çökmesi",
            "- Temizlik: çöp birikimi, koku, konteyner taşması, pislik",
            "- Park & Bahçe: ağaç devrilmesi, çim/bahçe bakımı, park ekipmanı arızası",
            "",
            "Öncelik rehberi:",
            "- high: aktif su/boru patlaması, trafiği/can güvenliğini tehdit eden durumlar",
            "- medium: günlük yaşamı etkileyen standart altyapı arızası",
            "- low: hafif, kozmetik, acil olmayan küçük sorunlar",
            "",
            "Geçerli kategoriler:",
            _build_category_prompt(categories),
        ]
    )

    return "\n".join(lines)


def _build_user_text(*, title: str, description: str, adress_text: str, has_image: bool) -> str:
    weak = _is_weak_text(title, description)
    lines = [
        "Aşağıdaki vatandaş bildirimini analiz et.",
        f"Başlık: {title}",
        f"Açıklama: {description}",
        f"Adres: {adress_text}",
    ]

    if has_image:
        lines.append(
            "Ek: Fotoğraf eklendi. Önce metni oku, sonra fotoğrafı incele. "
            "Metin yanlış veya alakasız olsa bile fotoğraftaki gerçek sorunu sınıflandır."
        )
        if weak:
            lines.append("Uyarı: Metin zayıf veya anlamsız görünüyor; kararı ağırlıklı olarak fotoğrafa dayandır.")
    elif weak:
        lines.append("Uyarı: Metin zayıf; adres ve genel bağlamdan en olası kategoriyi seç.")

    return "\n".join(lines)


def _call_groq(*, client: Groq, model: str, system_prompt: str, user_content) -> dict | None:
    completion = client.chat.completions.create(
        model=model,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_content},
        ],
        temperature=0.1,
        max_tokens=450,
        response_format={"type": "json_object"},
    )

    raw = completion.choices[0].message.content
    return _parse_json_response(raw)


def _compose_reason(parsed: dict) -> str:
    reason = str(parsed.get("reason") or "").strip()
    text_insight = str(parsed.get("textInsight") or "").strip()
    image_insight = str(parsed.get("imageInsight") or "").strip()
    conflict = parsed.get("conflict")

    parts = [reason] if reason else []
    if conflict and image_insight:
        parts.append(f"Metin-görsel farkı: görselde {image_insight}")
    elif image_insight and not reason:
        parts.append(image_insight)
    elif text_insight and not reason:
        parts.append(text_insight)

    return " ".join(parts).strip() or "AI analizi tamamlandı."


def _format_result(
    parsed: dict,
    categories: list[dict],
    *,
    title: str,
    description: str,
    has_image: bool,
) -> dict:
    working = {**parsed}

    if not has_image:
        working = _refine_text_only_result(
            working,
            title=title,
            description=description,
            categories=categories,
        )

    matched = _match_category(working.get("categoryName"), categories)
    ai_category = matched["name"] if matched else str(working.get("categoryName") or "").strip() or "Genel"
    ai_priority = _normalize_priority(working.get("priority"))

    return {
        "source": config.NAME,
        "engine": "groq",
        "category": ai_category,
        "priority": ai_priority,
        "priorityLabel": config.PRIORITY_LABELS.get(ai_priority, "Orta"),
        "categoryId": matched["id"] if matched else None,
        "reason": _compose_reason(working),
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
    system_prompt = _build_system_prompt(categories, has_image=has_image)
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
                return _format_result(
                    parsed,
                    categories,
                    title=title,
                    description=description,
                    has_image=True,
                )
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
        return _format_result(
            parsed,
            categories,
            title=title,
            description=description,
            has_image=False,
        )
    except Exception as error:
        print(f"[SmartMesh AI / Groq] Analiz hatası: {error}")
        return None
