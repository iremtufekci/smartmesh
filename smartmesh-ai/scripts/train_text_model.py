"""Hazır belediye şikayet setinden küçük metin modeli eğitir.

Veri: data/municipal_complaints.csv
Çıktı: models/text_classifier.joblib
"""
import csv
from pathlib import Path

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import FeatureUnion, Pipeline
import joblib

ROOT = Path(__file__).resolve().parents[1]
DATA_PATH = ROOT / "data" / "complaints.csv"
MODEL_PATH = ROOT / "models" / "text_classifier.joblib"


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


def load_rows():
    if not DATA_PATH.exists():
        raise SystemExit(
            "Egitim verisi yok. data/complaints.csv dosyasina "
            "text,category,priority kolonlariyla kendi setinizi koyun, sonra bu scripti calistirin."
        )
    with DATA_PATH.open(encoding="utf-8", newline="") as handle:
        reader = csv.DictReader(handle)
        rows = [row for row in reader if row.get("text") and row.get("category") and row.get("priority")]
    if len(rows) < 20:
        raise SystemExit(
            "Egitim verisi yok veya cok kisa. "
            "data/complaints.csv icine text,category,priority kolonlariyla kendi setinizi koyun."
        )
    return rows


def build_pipeline():
    features = FeatureUnion(
        [
            (
                "word",
                TfidfVectorizer(ngram_range=(1, 2), min_df=1, sublinear_tf=True),
            ),
            (
                "char",
                TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), min_df=1, sublinear_tf=True),
            ),
        ]
    )
    return Pipeline(
        [
            ("features", features),
            (
                "clf",
                LogisticRegression(
                    max_iter=800,
                    class_weight="balanced",
                    C=4.0,
                ),
            ),
        ]
    )


def main():
    rows = load_rows()
    texts = [normalize_text(row["text"]) for row in rows]
    categories = [row["category"].strip() for row in rows]
    priorities = [row["priority"].strip() for row in rows]

    category_model = build_pipeline()
    priority_model = build_pipeline()
    category_model.fit(texts, categories)
    priority_model.fit(texts, priorities)

    text_train, text_test, cat_train, cat_test = train_test_split(
        texts,
        categories,
        test_size=0.25,
        random_state=7,
        stratify=categories,
    )
    holdout = build_pipeline()
    holdout.fit(text_train, cat_train)
    holdout_acc = accuracy_score(cat_test, holdout.predict(text_test))

    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(
        {
            "category": category_model,
            "priority": priority_model,
            "samples": len(rows),
            "dataset": "data/complaints.csv",
        },
        MODEL_PATH,
    )

    print(f"Ornek sayisi: {len(rows)}")
    print(f"Kategori holdout dogruluk: {holdout_acc:.2%}")
    print(f"Model kaydedildi: {MODEL_PATH}")


if __name__ == "__main__":
    main()
