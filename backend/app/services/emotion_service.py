from functools import lru_cache

from transformers import pipeline


# ==========================================
# CONFIGURATION DU MODÈLE NLP
# ==========================================

MODEL_NAME = "tabularisai/multilingual-emotion-classification"

EMOTIONS_FR = {
    "anger": "Colère",
    "contempt": "Mépris",
    "disgust": "Dégoût",
    "fear": "Peur",
    "frustration": "Frustration",
    "gratitude": "Gratitude",
    "joy": "Joie",
    "love": "Amour",
    "neutral": "Neutralité",
    "sadness": "Tristesse",
    "surprise": "Surprise",
}


# ==========================================
# CHARGEMENT DU MODÈLE
# ==========================================

@lru_cache(maxsize=1)
def get_emotion_classifier():

    classifier = pipeline(
        task="text-classification",
        model=MODEL_NAME,
        function_to_apply="sigmoid",
        top_k=None,
        device=-1,
    )

    return classifier


# ==========================================
# DÉTECTION AUTOMATIQUE DES ÉMOTIONS
# ==========================================

def detect_emotion(text: str):

    if not text.strip():
        return {
            "emotion": "Non déterminée",
            "confidence": 0.0,
            "scores": [],
        }

    classifier = get_emotion_classifier()

    results = classifier(
        text,
        truncation=True,
        max_length=192,
    )

    if results and isinstance(results[0], list):
        results = results[0]

    # Trier les émotions par score décroissant
    results = sorted(
        results,
        key=lambda item: item["score"],
        reverse=True,
    )

    # Sélectionner l'émotion dominante
    dominant = results[0]

    emotion = EMOTIONS_FR.get(
        dominant["label"],
        dominant["label"],
    )

    if dominant["score"] < 0.5:
        emotion = "Non déterminée"

    return {
        "emotion": emotion,
        "confidence": round(
            dominant["score"] * 100, 2
        ),
        "scores": [
            {
                "emotion": EMOTIONS_FR.get(
                    item["label"],
                    item["label"],
                ),
                "score": round(
                    item["score"] * 100, 2
                ),
            }
            for item in results
        ],
    }