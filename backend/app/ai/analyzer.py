import joblib
from pathlib import Path

MODEL_PATH = Path(__file__).parent / "phishing_model.pkl"

def load_model():
    if not MODEL_PATH.exists():
        raise FileNotFoundError("AI phishing model has not been trained yet.")
    return joblib.load(MODEL_PATH)

def analyze_url(url):
    model = load_model()
    
    prediction = model.prediction([url])[0]
    
    probabilities = model.predict_proba([url])[0]
    confidence = float(max(probabilities))
    
    return {
        "url": url,
        "prediction": str(prediction),
        "confidence": round(confidence*100,2),
        "is_phishing": str(prediction).lower() == "phishing"
    }
    
    