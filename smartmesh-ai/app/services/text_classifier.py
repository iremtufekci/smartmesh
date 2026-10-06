from pathlib import Path

import joblib

ROOT = Path(__file__).resolve().parents[2]
MODEL_PATH = ROOT / "models" / "text_classifier.joblib"

HIGH_MARKERS = (
    "patladi",
    "fiskir",
    "tasti",
    "tasmis",
    "acik kablo",
    "kopuk kablo",
    "kivilcim",
    "trafo",
    "direk devril",
    "derin cukur",
    "yol cok",
    "can guven",
    "foseptik",
    "sel gibi",
    "sokagin yarisini",
)
LOW_MARKERS = ("hafif", "kucuk", "ufak", "damliyor", "damlat")

_bundle = None


def normalize_text(value: str) -> str:
    text = str(value or "").replace("İ", "i").replace("I", "ı").lower()
    text = (
        text.replace("ç", "c")
        .replace("ğ", "g")
        .replace("ı", "i")
        .replace("ö", "o")
        .replace("ş", "s")
        .replace("ü", "u")
    )
    return " ".join(text.split())


def fold(value: str) -> str:
    return normalize_text(value)


def model_ready() -> bool:
    return MODEL_PATH.exists()


def _load_bundle():
    global _bundle
    if _bundle is None:
        if not MODEL_PATH.exists():
            raise FileNotFoundError(f"Metin modeli yok: {MODEL_PATH}")
        _bundle = joblib.load(MODEL_PATH)
    return _bundle


def _match_category(predicted: str, categories: list[dict]) -> dict | None:
    target = fold(predicted)
    aliases = {
        "elektrik": ("elektrik",),
        "su & kanalizasyon": ("su", "kanalizasyon", "kanal"),
        "yol & kaldirim": ("yol", "kaldirim", "asfalt"),
        "temizlik": ("temizlik", "cop"),
        "park & bahce": ("park", "bahce", "yesil"),
    }
    wanted = aliases.get(target, (target,))

    for category in categories:
        name = fold(category.get("name") or "")
        if name == target or target in name or name in target:
            return category

    for category in categories:
        name = fold(category.get("name") or "")
        if any(token and token in name for token in wanted):
            return category
    return None


def _adjust_priority(text: str, priority: str) -> str:
    if any(marker in text for marker in HIGH_MARKERS):
        return "high"
    if priority == "high":
        return "high"
    if any(marker in text for marker in LOW_MARKERS) and priority != "high":
        return "low"
    if priority in {"low", "medium", "high"}:
        return priority
    return "medium"


def classify_issue_text(*, title: str, description: str, categories: list[dict]) -> dict:
    from app import config

    bundle = _load_bundle()
    text = normalize_text(f"{title}. {description}")
    category_model = bundle["category"]
    priority_model = bundle["priority"]

    probabilities = category_model.predict_proba([text])[0]
    labels = list(category_model.classes_)
    best_index = int(probabilities.argmax())
    predicted_name = labels[best_index]
    confidence = float(probabilities[best_index])
    priority = _adjust_priority(text, str(priority_model.predict([text])[0]))
    matched = _match_category(predicted_name, categories)
    category_name = matched["name"] if matched else predicted_name
    percent = round(confidence * 100)

    return {
        "source": config.NAME,
        "engine": "text-clf",
        "category": category_name,
        "priority": priority,
        "priorityLabel": config.PRIORITY_LABELS.get(priority, "Orta"),
        "categoryId": matched["id"] if matched else None,
        "reason": (
            f"Metin modeli bildirimi '{category_name}' olarak sınıfladı "
            f"(güven %{percent}). Öncelik: {config.PRIORITY_LABELS.get(priority, 'Orta')}."
        ),
        "aiCategory": category_name,
        "aiPriority": priority,
        "confidence": round(confidence, 4),
    }
