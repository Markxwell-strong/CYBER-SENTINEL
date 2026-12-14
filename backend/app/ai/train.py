
import json
from datetime import datetime, timezone
import joblib
from pathlib import Path
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from app.ai.dataset import TRAINING_DATA
from collections import Counter
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report

BASE_DIR = Path(__file__).parent
MODEL_PATH = BASE_DIR / "phishing_model.pkl"

urls = [item[0] for item in TRAINING_DATA]
labels = [item[1] for item in TRAINING_DATA]

if not TRAINING_DATA:
    raise ValueError("Training dataset is empty.")

if len(set(labels)) < 2:
    raise ValueError("Dataset must contain at least two categories.")

if not all(url and label for url, label in TRAINING_DATA):
    raise ValueError("Dataset contains empty URLs or labels.")

category_counts = Counter(labels)

print("Training Dataset Report")
print("--------------------------")
print(f"Total URLs: {len(urls)}")
print(f"Legitimate: {category_counts['legitimate']}")
print(f"Phishing: {category_counts['phishing']}")

model = Pipeline([
    ("vectorizer", TfidfVectorizer(analyzer="char", ngram_range=(3, 5))),
    ("classifier", LogisticRegression(
        max_iter=1000,
        class_weight="balanced"
        ))
])

X_train, X_test, y_train, y_test = train_test_split(
    urls,
    labels,
    test_size=0.2,
    random_state=42,
    stratify=labels
    )

model.fit(X_train, y_train)

predictions = model.predict(X_test)

print("\nModel Evaluation")
print("-----------------------")
print(f"Accuracy:{accuracy_score(y_test, predictions)*100:.2f}%")
print(classification_report(y_test, predictions))

model.fit(urls, labels)

joblib.dump(model, MODEL_PATH)

metadata = {
    "version": "1.0.0",
    "trained_at": datetime.now(timezone.utc).isoformat(),
    "dataset_size": len(TRAINING_DATA),
    "legitimate_samples": category_counts["legitimate"],
    "phishing_samples": category_counts["phishing"],
    "algorithm": "TF-IDF + Logistic Regression"
}

with open(BASE_DIR / "model_metadata.json", "w") as file:
    json.dump(metadata, file, indent=4)

print(f"AI Model trained and saved to {MODEL_PATH}")
