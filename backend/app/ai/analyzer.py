
import joblib
from pathlib import Path

MODEL_PATH = Path(__file__).parent / "phishing_model.pkl"

model = None


def load_model():
    global model

    if model is None:
        if not MODEL_PATH.exists():
            raise FileNotFoundError(
                "AI phishing model has not been trained yet."
            )

        model = joblib.load(MODEL_PATH)

    return model


def analyze_url(url):
    trained_model = load_model()

    prediction = trained_model.predict([url])[0]
    probabilities = trained_model.predict_proba([url])[0]

    confidence = float(max(probabilities))

    return {
        "url": url,
        "prediction": str(prediction),
        "confidence": round(confidence * 100, 2),
        "is_phishing": str(prediction).lower() == "phishing"
    }

def analyze_urls(urls):
    trained_model = load_model()
    
    predictions = trained_model.predict(urls)
    probabilities = trained_model.predict_proba(urls)
    
    results = []
    
    for url, prediction, probability in zip(
        urls, predictions, probabilities
    ):
        results.append({
            "url": url,
            "prediction": str(prediction),
            "confidence": round(float(max(probability)) * 100, 2),
            "is_phishing": str(prediction).lower() == "phishing"
        })
    return results