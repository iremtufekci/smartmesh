import base64
import io
import json
import re

from groq import Groq

from app import config

try:
    from PIL import Image
except ImportError:  # pragma: no cover
    Image = None

TEXT_MODEL = config.GROQ_MODEL or "qwen/qwen3.8-27b"
# Groq'da llama-3.2 vision modelleri kapatildi — guncel multimodal model:
VISION_MODEL = (config.GROQ_VISION_MODEL or "").strip() or "qwen/qwen3.8-27b"
VISION_MODEL_FALLBACKS = (VISION_MODEL,)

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
CLEANING_KEYWORDS = (
    "çöp", "cop", "koku", "pislik", "konteyner", "temizlik", " çöplük",
    "dağınık", "daginik", "leş", "les", "çöp yığın", "cop yigin",
)
PARK_KEYWORDS = (
    "park", "ağaç", "agac", "bahçe", "bahce", "çim", "cim", "bank", "salıncak",
    "salincak", "tahterevalli", "budama", "devrilmiş ağaç", "devilmis agac",
    "oyun parkı", "oyun parki", "yeşil alan", "yesil alan",
)

# Görsel analiz metninde aranacak ipuçları (imageInsight / sceneSummary)
VISUAL_ELECTRIC = (
    "sokak lambası", "sokak lambasi", "aydınlatma", "aydinlatma", "elektrik direği",
    "elektrik diregi", "kablo", "trafo", "yanık", "yanik", "kıvılcım", "kivilcim",
    "lamba direği", "lamba diregi", "sönük lamba", "sonuk lamba",
)
VISUAL_WATER = (
    "boru", "su birik", "su ak", "patlak", "kaçak", "kacak", "kanalizasyon",
    "musluk", "menhol", "ati su", "atık su", "sel", "su birikintisi",
    "pvc", "tesisat", "lağım", "lagam", "tıkan", "tikan", "drenaj",
    "pis su", "çamur", "camur", "foseptik", "atık", "atik", "clogged",
)
VISUAL_ROAD = (
    "çukur", "cukur", "asfalt", "kaldırım", "kaldirim", "çatlak", "catlak",
    "bordür", "bordur", "zemin", "kırık taş", "kirik tas", "yol hasarı",
    "yol hasari", "kaldırım taşı", "kaldirim tasi", "parke taş",
)
VISUAL_CLEANING = (
    "çöp konteyner", "cop konteyner", "çöp yığın", "cop yigin", "poşet yığın",
    "poset yigin", "konteyner taş", "hurda yığın", "çöp poşet", "cop poset",
)
VISUAL_PARK = (
    "ağaç", "agac", "çim", "cim", "salıncak", "salincak", "park bank",
    "budama", "devrilmiş ağaç", "devilmis agac", "bahçe", "bahce",
    "oyun park", "tahterevalli", "yeşil alan", "yesil alan",
)

# Görsel analizde kategori düzeltme (sıra önemli — spesifikten genele)
VISUAL_CATEGORY_RULES: tuple[tuple[str, tuple[str, ...]], ...] = (
    ("Su", (
        "boru", "pvc", "kanalizasyon", "tesisat", "menhol", "drenaj",
        "atık su", "ati su", "pis su", "lağım", "lagam", "foseptik", "musluk", "su birik",
        "pipe", "plumbing", "sewage", "drain", "sludge",
    )),
    ("Elektrik", (
        "sokak lambası", "sokak lambasi", "elektrik direği", "elektrik diregi",
        "trafo", "kopuk kablo", "açık kablo", "acik kablo", "aydınlatma direği",
    )),
    ("Yol", (
        "çukur", "cukur", "asfalt", "asfalt çukur", "yol çukur", "yol cukur",
        "kaldırım", "kaldirim", "bordür", "bordur", "asfalt çatlak",
        "kırık kaldırım", "kirik kaldirim", "kaldırım taşı", "parke taş",
    )),
    ("Park", (
        "salıncak", "salincak", "devrilmiş ağaç", "devilmis agac", "oyun park",
        "tahterevalli", "park bank", "budama", "yeşil alan",
    )),
    ("Temizlik", (
        "çöp konteyner", "cop konteyner", "çöp yığın", "cop yigin",
        "poşet yığın", "poset yigin", "hurda yığın", "çöp poşet",
    )),
)

CATEGORY_PROFILES = """
=== 1. Elektrik ===
Metin: sokak lambası, aydınlatma, elektrik direği, kablo, trafo, kısa devre, lamba yanmıyor
Görsel: kırık/sönük lamba, devrilmiş direk, açıkta kablo, yanmış trafo, kopmuş hat
NOT: Sokak lambası/direk/kablo = Elektrik (Yol veya Temizlik değil!)
Örnek olaylar: lamba yanmıyor, direk devrildi, kablo kopuk, aydınlatma arızası
Öncelik: high= açıkta kablo/can riski; medium= lamba arızası; low= hafif aydınlatma kusuru

=== 2. Su & Kanalizasyon ===
Metin: boru patlaması, su kaçağı, kanalizasyon tıkanıklığı, akan su, lağım, musluk
Görsel: patlak/pvc/metal boru, tıkanmış/boklu/çamurlu boru hattı, yerde su birikintisi, akan su, menhol, atık su taşması
NOT: Kirli veya çamurlu boru/tesisat = Su & Kanalizasyon (Temizlik değil!)
Örnek olaylar: boru patladı, sokakta su birikiyor, kanalizasyon kokuyor/ taşıyor, boru tıkanıklığı
Öncelik: high= aktif patlama/akan su/tıkanıklık taşması; medium= yavaş kaçak/kirli boru; low= damlama/küçük sızıntı

=== 3. Yol & Kaldırım ===
Metin: çukur, asfalt çatlak, kırık kaldırım, bordür kırık, yol çökmesi, kaldırım taşı kalkmış
Görsel: asfalt çukuru, çatlak zemin, kırık kaldırım taşı, çökmüş bordür, düzensiz zemin
NOT: Asfalt/kaldırım/bordür hasarı = Yol & Kaldırım (Temizlik değil — yol üstü moloz dahil!)
Örnek olaylar: yolda çukur, kaldırım kırık, asfalt parçalandı
Öncelik: high= derin/geniş çukur, trafik riski; medium= orta hasar; low= küçük çatlak

=== 4. Temizlik ===
Metin: çöp birikimi, koku, konteyner taşması, illegal döküm, pislik, moloz
Görsel: çöp yığını, taşan konteyner, dağınık poşet/karton, sokakta çöp, hurda yığını
NOT: Temizlik YALNIZCA çöp/atık birikimi içindir. Boru, yol, lamba, ağaç = diğer kategoriler!
Örnek olaylar: çöp toplanmıyor, konteyner dolu taştı, sokakta poşet yığını
Öncelik: high= büyük yığın/sağlık riski; medium= normal çöp birikimi; low= az miktar

=== 5. Park & Bahçe ===
Metin: devrilmiş ağaç, kırık salıncak, budama, kurumuş çim, park ekipmanı arızası
Görsel: devrilmiş/kırık ağaç, kırık bank/salıncak, bakımsız çim, kırık oyun ekipmanı
NOT: Ağaç, çim, salıncak, park bankı = Park & Bahçe (Temizlik veya Yol değil!)
Örnek olaylar: ağaç devrildi, park bankı kırık, budama gerekli
Öncelik: high= devrilmiş ağaç/yol üstünde; medium= ekipman arızası; low= bakım ihtiyacı
"""

HIGH_PRIORITY_KEYWORDS = (
    "patla", "patlak", "akan", "taşkın", "taskin", "acil", "tehlike", "can güven",
    "trafik engeli", "devril", "çökmüş", "cokmus", "derin çukur", "derin cukur",
    "aktif kaçak", "su birikintisi", "sel", "elektrik kaçağı",
)
LOW_PRIORITY_KEYWORDS = (
    "hafif", "küçük", "kucuk", "estetik", "leke", "boya", "çizik", "cizik", "minör", "minor",
)

# Anlamlı bildirim dili (kategori kelimesi olmasa bile metin güvenilir sayılır)
GENERAL_ISSUE_HINTS = (
    "sorun", "problem", "arıza", "ariza", "bozuk", "kırık", "kirik", "patlak",
    "akan", "taşıyor", "tasiyor", "yanmıyor", "yanmiyor", "devril", "çukur",
    "cukur", "koku", "tehlike", "acil", "lütfen", "lutfen", "bakın", "bakin",
    "düzelt", "duzelt", "onarım", "onari", "tamir", "birikiyor", "akıyor",
    "akiyor", "tıkan", "tikan", "kaçak", "kacak", "mahalle", "sokak",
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

    alias_groups = (
        ("temizlik", "çöp", "cop", "atık", "atik"),
        ("elektrik", "lamba", "aydınlatma", "aydinlatma"),
        ("yol", "kaldırım", "kaldirim", "ulaşım", "ulasim", "asfalt"),
        ("park", "bahçe", "bahce"),
        ("kanalizasyon", "su &", "su ve"),
    )
    for group in alias_groups:
        if not any(token in normalized for token in group):
            continue
        for category in categories:
            name = category["name"].lower()
            if any(token in name for token in group):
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


def _is_vision_model(model: str) -> bool:
    name = (model or "").lower()
    return "vision" in name or "qwen" in name


def _groq_extra_body(model: str) -> dict | None:
    """Qwen3.6 thinking modu JSON cevabini tuketiyor; kapat."""
    if "qwen" in (model or "").lower():
        return {"reasoning_effort": "none"}
    return None


def _strip_thinking_tags(raw: str | None) -> str:
    """Model dusunce blogunu atla; JSON cevabini cikar."""
    if not raw:
        return ""
    text = str(raw).strip()
    json_match = re.search(r"\{[\s\S]*\}", text)
    if json_match:
        return json_match.group(0)
    return text


def _call_groq(*, client: Groq, model: str, system_prompt: str, user_content, max_tokens: int = 500) -> dict | None:
    kwargs = {
        "model": model,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_content},
        ],
        "temperature": 0.1,
        "max_tokens": max_tokens,
        "response_format": {"type": "json_object"},
    }
    extra_body = _groq_extra_body(model)
    if extra_body:
        kwargs["extra_body"] = extra_body
    completion = client.chat.completions.create(**kwargs)

    return _parse_json_response(completion.choices[0].message.content)


def _call_groq_multimodal(
    *,
    client: Groq,
    model: str,
    system_prompt: str,
    user_content,
    categories: list[dict],
    max_tokens: int = 500,
) -> dict | None:
    """Goruntu + metin multimodal cagri."""
    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": user_content},
    ]
    extra_body = _groq_extra_body(model)
    token_key = "max_completion_tokens" if _is_vision_model(model) else "max_tokens"

    for use_json in (True, False):
        try:
            kwargs = {
                "model": model,
                "messages": messages,
                "temperature": 0.1,
                token_key: max_tokens,
            }
            if extra_body:
                kwargs["extra_body"] = extra_body
            if use_json:
                kwargs["response_format"] = {"type": "json_object"}

            completion = client.chat.completions.create(**kwargs)
            raw = _strip_thinking_tags(completion.choices[0].message.content)
            parsed = _parse_json_response(raw)
            if parsed and _vision_result_is_usable(parsed):
                return parsed
            if raw:
                fallback = _parse_category_from_free_text(raw, categories)
                if fallback:
                    return fallback
        except Exception as error:
            if use_json:
                print(f"[SmartMesh AI / Groq] JSON vision modu basarisiz ({model}): {error}")
                continue
            print(f"[SmartMesh AI / Groq] Vision cagri hatasi ({model}): {error}")
            break

    return None


def _prepare_image_base64(image_base64: str, image_mime_type: str | None) -> tuple[str, str]:
    """Groq vision limitlerine uygun JPEG base64 üret."""
    mime = image_mime_type or "image/jpeg"
    if not image_base64 or not Image:
        return image_base64, mime

    try:
        raw = base64.b64decode(image_base64)
        if len(raw) <= 3_500_000:
            return image_base64, mime

        with Image.open(io.BytesIO(raw)) as img:
            img = img.convert("RGB")
            img.thumbnail((1280, 1280))
            buffer = io.BytesIO()
            img.save(buffer, format="JPEG", quality=82, optimize=True)
            compressed = base64.b64encode(buffer.getvalue()).decode("ascii")
            print(f"[SmartMesh AI / Groq] Görsel sıkıştırıldı: {len(raw)} -> {len(buffer.getvalue())} byte")
            return compressed, "image/jpeg"
    except Exception as error:
        print(f"[SmartMesh AI / Groq] Görsel sıkıştırma atlandı: {error}")
        return image_base64, mime


def _parse_category_from_free_text(raw: str, categories: list[dict] | None = None) -> dict | None:
    """Serbest metin veya kırık JSON içinden kategori ipuçlarını çıkar."""
    blob = str(raw or "").lower()
    if not blob.strip():
        return None

    if categories:
        for category in categories:
            name = category["name"].lower()
            if name in blob:
                return {
                    "sceneSummary": raw.strip()[:500],
                    "suggestedCategory": category["name"],
                    "severityHint": "medium",
                    "confidence": "medium",
                }

    for fragment, keywords in VISUAL_CATEGORY_RULES:
        if any(keyword in blob for keyword in keywords):
            matched = _find_category(categories, fragment) if categories else None
            category_name = matched["name"] if matched else fragment
            return {
                "sceneSummary": raw.strip()[:500],
                "suggestedCategory": category_name,
                "severityHint": "medium",
                "confidence": "medium",
            }

    return None


def _vision_result_is_usable(parsed: dict | None) -> bool:
    if not parsed:
        return False
    return bool(
        parsed.get("sceneSummary")
        or parsed.get("suggestedCategory")
        or parsed.get("damageType")
        or parsed.get("visibleElements")
    )


def _build_category_prompt(categories: list[dict]) -> str:
    lines = []
    for category in categories:
        line = f"- {category['name']}"
        if category.get("description"):
            line += f": {category['description']}"
        lines.append(line)
    return "\n".join(lines)


def _build_analysis_guide(categories: list[dict]) -> str:
    return "\n".join(
        [
            CATEGORY_PROFILES.strip(),
            "",
            "Veritabanındaki geçerli kategori adları (tam eşleşme kullan):",
            _build_category_prompt(categories),
        ]
    )


def _score_text_only(text: str) -> dict[str, int]:
    return {
        "electric": sum(1 for k in ELECTRIC_KEYWORDS if k in text),
        "water": sum(1 for k in WATER_KEYWORDS if k in text),
        "road": sum(1 for k in ROAD_KEYWORDS if k in text),
        "cleaning": sum(1 for k in CLEANING_KEYWORDS if k in text),
        "park": sum(1 for k in PARK_KEYWORDS if k in text),
    }


def _score_visual_only(image_analysis: dict | None) -> dict[str, int]:
    if not image_analysis:
        return {"electric": 0, "water": 0, "road": 0, "cleaning": 0, "park": 0}

    blob = _combined_text(
        image_analysis.get("sceneSummary"),
        image_analysis.get("damageType"),
        " ".join(image_analysis.get("visibleElements") or []),
        image_analysis.get("suggestedCategory"),
    )
    return {
        "electric": sum(1 for k in VISUAL_ELECTRIC if k in blob),
        "water": sum(1 for k in VISUAL_WATER if k in blob),
        "road": sum(1 for k in VISUAL_ROAD if k in blob),
        "cleaning": sum(1 for k in VISUAL_CLEANING if k in blob),
        "park": sum(1 for k in VISUAL_PARK if k in blob),
    }


def _text_has_clear_signal(title: str, description: str) -> bool:
    """Metinde kategori veya anlamlı sorun ifadesi var mı? (sadasd gibi anlamsız metin = hayır)"""
    text = _combined_text(title, description)
    if not text.strip():
        return False

    scores = _score_text_only(text)
    if max(scores.values(), default=0) >= 1:
        return True

    if _has_any(text, GENERAL_ISSUE_HINTS):
        return True

    return False


def _category_from_scores(scores: dict[str, int], categories: list[dict]) -> dict | None:
    if max(scores.values(), default=0) == 0:
        return None

    top_score = max(scores.values())
    winners = [key for key, value in scores.items() if value == top_score]
    if len(winners) > 1:
        return None

    winner = winners[0]
    mapping = {
        "electric": "Elektrik",
        "water": "Su",
        "road": "Yol",
        "cleaning": "Temizlik",
        "park": "Park",
    }
    return _find_category(categories, mapping.get(winner, ""))


def _visual_blob(image_analysis: dict | None) -> str:
    if not image_analysis:
        return ""
    return _combined_text(
        image_analysis.get("sceneSummary"),
        image_analysis.get("damageType"),
        " ".join(image_analysis.get("visibleElements") or []),
        image_analysis.get("suggestedCategory"),
    )


def _has_cleaning_signal(title: str, description: str, image_analysis: dict | None) -> bool:
    text = _combined_text(title, description)
    if _has_any(text, CLEANING_KEYWORDS):
        return True
    blob = _visual_blob(image_analysis)
    cleaning_keywords = VISUAL_CATEGORY_RULES[-1][1]  # Temizlik kural seti
    return bool(blob and _has_any(blob, cleaning_keywords))


def _prevent_false_cleaning(
    working: dict,
    *,
    title: str,
    description: str,
    categories: list[dict],
    image_analysis: dict | None,
) -> dict:
    """AI her şeyi Temizlik saymasın — somut çöp ipucu yoksa başka kategoriye yönlendir."""
    category_name = str(working.get("categoryName") or "")
    if "temizlik" not in category_name.lower():
        return working

    if _has_cleaning_signal(title, description, image_analysis):
        return working

    blob = _visual_blob(image_analysis)
    if blob:
        for fragment, keywords in VISUAL_CATEGORY_RULES:
            if fragment == "Temizlik":
                continue
            if _has_any(blob, keywords):
                matched = _find_category(categories, fragment)
                if matched:
                    return {**working, "categoryName": matched["name"]}

        scores = _score_visual_only(image_analysis)
        best = _category_from_scores(scores, categories)
        if best and "temizlik" not in best["name"].lower():
            return {**working, "categoryName": best["name"]}

    suggested = str((image_analysis or {}).get("suggestedCategory") or "")
    if suggested and "temizlik" not in suggested.lower():
        return {**working, "categoryName": suggested}

    return working


def _refine_category_from_visual(
    parsed: dict,
    *,
    categories: list[dict],
    image_analysis: dict | None,
) -> dict:
    """Yalnızca görsel sinyallerle kategori düzelt (metin karıştırma)."""
    if not image_analysis:
        return parsed

    blob = _combined_text(
        image_analysis.get("sceneSummary"),
        image_analysis.get("damageType"),
        " ".join(image_analysis.get("visibleElements") or []),
        image_analysis.get("suggestedCategory"),
    )
    refined = {**parsed}

    for fragment, keywords in VISUAL_CATEGORY_RULES:
        if _has_any(blob, keywords):
            matched_cat = _find_category(categories, fragment)
            if matched_cat:
                refined["categoryName"] = matched_cat["name"]
                return refined

    scores = _score_visual_only(image_analysis)
    best = _category_from_scores(scores, categories)

    if best and max(scores.values()) >= 1:
        refined["categoryName"] = best["name"]
    elif image_analysis.get("suggestedCategory"):
        matched = _match_category(image_analysis.get("suggestedCategory"), categories)
        if matched:
            refined["categoryName"] = matched["name"]

    return refined


def _analyze_image_with_vision(
    client: Groq,
    *,
    image_base64: str,
    image_mime_type: str,
    categories: list[dict],
) -> dict | None:
    """Fotoğrafı detaylı analiz et."""
    prepared_base64, prepared_mime = _prepare_image_base64(image_base64, image_mime_type)

    system_prompt = "\n".join(
        [
            "Sen belediye altyapı fotoğraf analistisin. Fotoğraftaki sorunu Türkçe ve somut tarif et.",
            "Beş kategori dışına çıkma: Elektrik, Su & Kanalizasyon, Yol & Kaldırım, Temizlik, Park & Bahçe.",
            "Fotoğrafta ne görüyorsan onu yaz; metin yokmuş gibi yalnızca görsele odaklan.",
            "Varsayılan severityHint: medium. high yalnızca aktif tehlike (patlayan boru, derin çukur, açık kablo).",
            "Kategori ayrımı:",
            "- Su & Kanalizasyon: boru, tesisat, kanalizasyon, su birikintisi, kirli/tıkanık boru",
            "- Elektrik: sokak lambası, direk, kablo, trafo",
            "- Yol & Kaldırım: asfalt çukuru, kırık kaldırım, bordür",
            "- Park & Bahçe: ağaç, çim, salıncak, park ekipmanı",
            "- Temizlik: YALNIZCA çöp konteyneri veya poşet/karton yığını — kirli boru/çamur Temizlik DEĞİL!",
            "",
            _build_analysis_guide(categories),
            "",
            "Yanıt JSON:",
            "{",
            '  "sceneSummary": "<fotoğrafta ne görüyorsun>",',
            '  "damageType": "<hasar türü>",',
            '  "visibleElements": ["<nesne1>", "<nesne2>"],',
            '  "suggestedCategory": "<listeden tam kategori adı>",',
            '  "severityHint": "low|medium|high",',
            '  "confidence": "low|medium|high"',
            "}",
        ]
    )

    user_content = [
        {
            "type": "text",
            "text": (
                "Bu fotoğrafı analiz et. Beş kategoriden birini seç: "
                "Su/boru, Elektrik/lamba, Yol/kaldırım, Çöp/temizlik, Park/bahçe. "
                "Kirli boru=Su, çukur=Yol, lamba=Elektrik, çöp yığını=Temizlik, ağaç/salıncak=Park. "
                "Hasar ciddiyetini belirt (yüksek/orta/düşük)."
            ),
        },
        {
            "type": "image_url",
            "image_url": {
                "url": f"data:{prepared_mime or 'image/jpeg'};base64,{prepared_base64}",
            },
        },
    ]

    for model in dict.fromkeys(VISION_MODEL_FALLBACKS):
        try:
            parsed = _call_groq_multimodal(
                client=client,
                model=model,
                system_prompt=system_prompt,
                user_content=user_content,
                categories=categories,
                max_tokens=512,
            )
            if _vision_result_is_usable(parsed):
                if parsed.get("suggestedCategory"):
                    matched = _match_category(parsed.get("suggestedCategory"), categories)
                    if matched:
                        parsed["suggestedCategory"] = matched["name"]
                print(f"[SmartMesh AI / Groq] Görsel analiz başarılı ({model}).")
                return parsed
        except Exception as error:
            print(f"[SmartMesh AI / Groq] Görsel analiz hatası ({model}): {error}")

    return None


def _analyze_image_category_only(
    client: Groq,
    *,
    image_base64: str,
    image_mime_type: str,
    categories: list[dict],
) -> dict | None:
    """Son çare: yalnızca kategori adı iste."""
    prepared_base64, prepared_mime = _prepare_image_base64(image_base64, image_mime_type)
    category_names = ", ".join(category["name"] for category in categories)

    user_content = [
        {
            "type": "text",
            "text": (
                f"Bu fotoğraftaki belediye sorununu sınıflandır. "
                f"Yalnızca şu kategorilerden birini yaz: {category_names}. "
                "Kirli boru/tesisat = Su & Kanalizasyon. Çöp yığını = Temizlik."
            ),
        },
        {
            "type": "image_url",
            "image_url": {"url": f"data:{prepared_mime};base64,{prepared_base64}"},
        },
    ]

    for model in dict.fromkeys(VISION_MODEL_FALLBACKS):
        try:
            extra_body = _groq_extra_body(model)
            kwargs = {
                "model": model,
                "messages": [{"role": "user", "content": user_content}],
                "temperature": 0,
                "max_completion_tokens": 120,
            }
            if extra_body:
                kwargs["extra_body"] = extra_body
            completion = client.chat.completions.create(**kwargs)
            raw = _strip_thinking_tags(completion.choices[0].message.content)
            parsed = _parse_category_from_free_text(raw, categories)
            if parsed:
                print(f"[SmartMesh AI / Groq] Son care gorsel siniflandirma ({model}).")
                return parsed
        except Exception as error:
            print(f"[SmartMesh AI / Groq] Son care vision hatasi ({model}): {error}")

    return None


def _analyze_text_only(
    client: Groq,
    *,
    title: str,
    description: str,
    adress_text: str,
    categories: list[dict],
) -> dict | None:
    """Adım 1: Yalnızca başlık ve açıklamayı analiz et."""
    system_prompt = "\n".join(
        [
            f"Sen {config.NAME}'sın. Vatandaş bildirimini YALNIZCA metne göre kategorize et.",
            "Fotoğraf veya görsel bilgisi yok; sadece başlık, açıklama ve adresi kullan.",
            "",
            "Kurallar:",
            "- Beş kategoriden yalnızca birini seç.",
            "- Metinde net ipucu yoksa Temizlik seçme; confidence: low döndür.",
            "- ASLA varsayılan kategori olarak Temizlik kullanma.",
            "- Öncelik için medium varsayma; rehberdeki high/medium/low örneklerine uy.",
            "",
            _build_analysis_guide(categories),
            "",
            "JSON yanıt:",
            "{",
            '  "textInsight": "<metinden çıkan bulgu>",',
            '  "categoryName": "<tam kategori adı>",',
            '  "priority": "low|medium|high",',
            '  "confidence": "low|medium|high",',
            '  "reason": "<1-2 cümle gerekçe>"',
            "}",
        ]
    )

    user_content = "\n".join(
        [
            f"Başlık: {title}",
            f"Açıklama: {description}",
            f"Adres: {adress_text}",
        ]
    )

    return _call_groq(
        client=client,
        model=TEXT_MODEL,
        system_prompt=system_prompt,
        user_content=user_content,
        max_tokens=400,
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
    """Kategoriye gore oncelik — varsayilan orta; yuksek/dusuk icin net sinyal gerekir."""
    image_text = ""
    if image_analysis:
        image_text = _combined_text(
            image_analysis.get("sceneSummary"),
            image_analysis.get("damageType"),
            " ".join(image_analysis.get("visibleElements") or []),
        )

    blob = _combined_text(
        title,
        description,
        parsed.get("reason"),
        parsed.get("imageInsight"),
        parsed.get("textInsight"),
        image_text,
    )

    cat = category_name.lower()

    # Acil/tehlike ifadeleri (tum kategoriler)
    if _has_any(blob, HIGH_PRIORITY_KEYWORDS):
        return "high"

    # Kategori bazli YUKSEK — yalnizca aktif/tehlikeli durumlar
    if "su" in cat or "kanal" in cat:
        if _has_any(blob, ("patla", "patlak", "akan su", "aktif kaçak", "aktif kacak", "taşkın", "taskin", "sel ", " su akıyor", " su akiyor")):
            return "high"
    elif "yol" in cat or "kaldırım" in cat or "kaldirim" in cat:
        if _has_any(blob, ("derin çukur", "derin cukur", "trafik engeli", "trafik riski", "geniş çukur", "genis cukur")):
            return "high"
    elif "elektrik" in cat:
        if _has_any(blob, ("kopuk kablo", "açık kablo", "acik kablo", "açıkta kablo", "acikta kablo", "kıvılcım", "kivilcim", "yangın", "yangin", "devrilmiş direk", "devilmis direk")):
            return "high"
    elif "temizlik" in cat:
        if _has_any(blob, ("sağlık riski", "saglik riski", "büyük yığın", "buyuk yigin", "zehir", "fare")):
            return "high"
    elif "park" in cat or "bahçe" in cat or "bahce" in cat:
        if _has_any(blob, ("devrilmiş ağaç", "devilmis agac", "yol üstünde", "yol ustu", "yolu kapatt", "yolu kapatt")):
            return "high"

    # Dusuk sinyaller
    if _has_any(blob, LOW_PRIORITY_KEYWORDS):
        return "low"
    if "temizlik" in cat and _has_any(blob, ("az çöp", "az cop", "hafif", "küçük miktar", "kucuk miktar")):
        return "low"
    if ("park" in cat or "bahçe" in cat or "bahce" in cat) and _has_any(blob, ("budama", "kurumuş çim", "kurumus cim", "bakım", "bakim", "estetik")):
        return "low"
    if ("su" in cat or "kanal" in cat) and _has_any(blob, ("damlama", "hafif sızınt", "hafif sizint", "küçük sızınt", "kucuk sizint")):
        return "low"
    if ("yol" in cat or "kaldırım" in cat) and _has_any(blob, ("küçük çatlak", "kucuk catlak", "hafif çizik", "estetik")):
        return "low"
    if "elektrik" in cat and _has_any(blob, ("hafif", "estetik", "sönük", "sonuk")):
        return "low"

    severity_hint = str((image_analysis or {}).get("severityHint") or "").lower()
    if severity_hint == "low":
        return "low"

    # AI'nin severityHint=high degerine körü körüne guvenme — varsayilan orta
    return "medium"


def _compose_reason(
    parsed: dict,
    image_analysis: dict | None,
    *,
    analysis_source: str = "text",
    ai_priority: str = "medium",
) -> str:
    reason = str(parsed.get("reason") or "").strip()
    text_insight = str(parsed.get("textInsight") or "").strip()
    image_insight = str(parsed.get("imageInsight") or "").strip()

    if not image_insight and image_analysis:
        image_insight = str(image_analysis.get("sceneSummary") or "").strip()

    if analysis_source == "text+image":
        parts = []
        if text_insight:
            parts.append(f"Metin: {text_insight}")
        elif reason:
            parts.append(f"Metin: {reason}")
        if image_insight:
            parts.append(f"Görsel: {image_insight}")
        if parts:
            return " ".join(parts)
        return "Metin ve görsel birlikte yorumlandı."

    if analysis_source == "image":
        severity_label = {"high": "yüksek", "medium": "orta", "low": "düşük"}.get(ai_priority, "orta")
        if image_insight:
            return f"Metin yetersiz; görsel analiz ({severity_label} öncelik): {image_insight}"
        if reason:
            return f"Metin yetersiz; görsel analiz ({severity_label} öncelik): {reason}"
        return f"Görsel analiz tamamlandı ({severity_label} öncelik)."

    if reason:
        return reason
    if text_insight:
        return f"Metin analizi: {text_insight}"
    if image_insight:
        return f"Görsel: {image_insight}"
    return "AI analizi tamamlandı."


def _format_result(
    parsed: dict,
    categories: list[dict],
    *,
    title: str,
    description: str,
    analysis_source: str,
    image_analysis: dict | None = None,
) -> dict:
    working = {**parsed}

    if analysis_source in ("text", "text+image"):
        working = _refine_text_only_category(
            working,
            title=title,
            description=description,
            categories=categories,
        )
    else:
        working = _refine_category_from_visual(
            working,
            categories=categories,
            image_analysis=image_analysis,
        )

    working = _prevent_false_cleaning(
        working,
        title=title,
        description=description,
        categories=categories,
        image_analysis=image_analysis,
    )

    matched = _match_category(working.get("categoryName"), categories)
    ai_category = matched["name"] if matched else str(working.get("categoryName") or "").strip() or "Genel"
    ai_priority = _refine_priority(
        working,
        title=title,
        description=description,
        category_name=ai_category,
        image_analysis=image_analysis if analysis_source != "text" else None,
    )

    return {
        "source": config.NAME,
        "engine": "groq",
        "category": ai_category,
        "priority": ai_priority,
        "priorityLabel": config.PRIORITY_LABELS.get(ai_priority, "Orta"),
        "categoryId": matched["id"] if matched else None,
        "reason": _compose_reason(working, image_analysis, analysis_source=analysis_source, ai_priority=ai_priority),
        "aiCategory": ai_category,
        "aiPriority": ai_priority,
        "analysisSource": analysis_source,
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
    has_image = bool(image_base64 and str(image_base64).strip())
    clear_text = _text_has_clear_signal(title, description)

    if has_image:
        print(f"[SmartMesh AI / Groq] Görsel alındı, base64 uzunluk: {len(str(image_base64))}")

    text_parsed = _analyze_text_only(
        client,
        title=title,
        description=description,
        adress_text=adress_text,
        categories=categories,
    )

    image_analysis = None
    if has_image:
        print("[SmartMesh AI / Groq] Metin ve görsel birlikte yorumlanıyor.")
        image_analysis = _analyze_image_with_vision(
            client,
            image_base64=image_base64,
            image_mime_type=image_mime_type or "image/jpeg",
            categories=categories,
        )
        if not image_analysis:
            image_analysis = _analyze_image_category_only(
                client,
                image_base64=image_base64,
                image_mime_type=image_mime_type or "image/jpeg",
                categories=categories,
            )

    if text_parsed and image_analysis:
        merged = {
            **text_parsed,
            "imageInsight": str(image_analysis.get("sceneSummary") or ""),
        }
        if not clear_text:
            merged["categoryName"] = image_analysis.get("suggestedCategory") or text_parsed.get("categoryName")
            merged["priority"] = image_analysis.get("severityHint") or text_parsed.get("priority") or "medium"
        return _format_result(
            merged,
            categories,
            title=title,
            description=description,
            analysis_source="text+image",
            image_analysis=image_analysis,
        )

    if image_analysis:
        visual_parsed = {
            "categoryName": image_analysis.get("suggestedCategory"),
            "priority": image_analysis.get("severityHint") or "medium",
            "imageInsight": str(image_analysis.get("sceneSummary") or ""),
            "reason": str(image_analysis.get("damageType") or image_analysis.get("sceneSummary") or ""),
            "textInsight": "",
        }
        return _format_result(
            visual_parsed,
            categories,
            title=title,
            description=description,
            analysis_source="image",
            image_analysis=image_analysis,
        )

    if text_parsed and (clear_text or not has_image):
        return _format_result(
            text_parsed,
            categories,
            title=title,
            description=description,
            analysis_source="text",
            image_analysis=None,
        )

    if not clear_text and not has_image:
        print("[SmartMesh AI / Groq] Anlamsız metin ve görsel yok — kategori atanmadı.")
        return None

    print("[SmartMesh AI / Groq] Analiz başarısız.")
    return None


def analyze_image_with_groq(
    *,
    title: str,
    description: str,
    categories: list[dict],
    image_base64: str,
    image_mime_type: str | None = "image/jpeg",
) -> dict | None:
    """Yalnızca fotoğrafı sınıflandırır. Metin modeli bu yola girmez."""
    if not config.GROQ_API_KEY:
        print("[SmartMesh AI / Groq] GROQ_API_KEY tanımlı değil.")
        return None
    if not categories or not str(image_base64 or "").strip():
        return None

    client = Groq(api_key=config.GROQ_API_KEY)
    print(f"[SmartMesh AI / Groq] Yalnızca görsel analiz, base64 uzunluk: {len(str(image_base64))}")

    image_analysis = _analyze_image_with_vision(
        client,
        image_base64=image_base64,
        image_mime_type=image_mime_type or "image/jpeg",
        categories=categories,
    )
    if not image_analysis:
        image_analysis = _analyze_image_category_only(
            client,
            image_base64=image_base64,
            image_mime_type=image_mime_type or "image/jpeg",
            categories=categories,
        )
    if not image_analysis:
        print("[SmartMesh AI / Groq] Görsel analiz başarısız.")
        return None

    visual_parsed = {
        "categoryName": image_analysis.get("suggestedCategory"),
        "priority": image_analysis.get("severityHint") or "medium",
        "imageInsight": str(image_analysis.get("sceneSummary") or ""),
        "reason": str(image_analysis.get("damageType") or image_analysis.get("sceneSummary") or ""),
        "textInsight": "",
    }
    result = _format_result(
        visual_parsed,
        categories,
        title=title,
        description=description,
        analysis_source="image",
        image_analysis=image_analysis,
    )
    result["engine"] = "groq-vision"
    return result
