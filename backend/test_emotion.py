from app.services.emotion_service import detect_emotion


messages = [
    "Je suis très heureuse, j'ai réussi mon examen !",

    "Je suis triste et je me sens seule.",

    "Je suis tellement en colère contre lui.",

    "J'ai peur de rater mon entretien demain.",

    "Merci beaucoup pour ton aide.",

    "I am so happy today!",

    "أنا حزينة جدا اليوم",

    "Il est 15 heures.",
]


for message in messages:

    result = detect_emotion(message)

    print("\n" + "=" * 60)

    print("Message :", message)

    print("Emotion dominante :", result["emotion"])

    print("Score :", result["confidence"], "%")

    print("Top 3 des emotions :")

    for item in result["scores"][:3]:
        print(
            "-",
            item["emotion"],
            ":",
            item["score"],
            "%"
        )