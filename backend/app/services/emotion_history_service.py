from sqlalchemy import func

from app.database.database import SessionLocal
from app.models.emotion import Emotion


# ==========================================
# STATISTIQUES EMOTIONNELLES
# ==========================================

def get_emotion_stats(user_id: int):

    with SessionLocal() as db:

        # Nombre total d'emotions enregistrees

        total = (
            db.query(func.count(Emotion.id))
            .filter(Emotion.user_id == user_id)
            .scalar()
        ) or 0

        # Distribution des emotions

        distribution = (
            db.query(
                Emotion.emotion,
                func.count(Emotion.id)
            )
            .filter(Emotion.user_id == user_id)
            .group_by(Emotion.emotion)
            .order_by(
                func.count(Emotion.id).desc(),
                Emotion.emotion.asc()
            )
            .all()
        )

        emotion_distribution = [
            {
                "emotion": emotion,
                "count": count,
                "percentage": (
                    round(count / total * 100, 2)
                    if total > 0 else 0
                )
            }
            for emotion, count in distribution
        ]

        # Emotion dominante

        dominant_emotion = (
            emotion_distribution[0]["emotion"]
            if emotion_distribution else None
        )

        # Score moyen du modele NLP

        average_confidence = (
            db.query(func.avg(Emotion.confidence))
            .filter(Emotion.user_id == user_id)
            .scalar()
        )

        # Distribution par persona

        personas = (
            db.query(
                Emotion.persona,
                func.count(Emotion.id)
            )
            .filter(Emotion.user_id == user_id)
            .group_by(Emotion.persona)
            .all()
        )

        persona_distribution = [
            {
                "persona": persona,
                "count": count,
                "percentage": (
                    round(count / total * 100, 2)
                    if total > 0 else 0
                )
            }
            for persona, count in personas
        ]

        # Evolution quotidienne

        daily_activity = (
            db.query(
                func.date(Emotion.created_at),
                func.count(Emotion.id)
            )
            .filter(Emotion.user_id == user_id)
            .group_by(func.date(Emotion.created_at))
            .order_by(func.date(Emotion.created_at))
            .all()
        )

        return {
            "total_messages": total,

            "dominant_emotion": dominant_emotion,

            "average_confidence": round(
                float(average_confidence or 0), 2
            ),

            "emotion_distribution":
                emotion_distribution,

            "persona_distribution":
                persona_distribution,

            "daily_activity": [
                {
                    "date": date,
                    "count": count
                }
                for date, count in daily_activity
            ]
        }


# ==========================================
# HISTORIQUE EMOTIONNEL
# ==========================================

def get_emotion_history(
    user_id: int,
    limit: int = 50
):

    with SessionLocal() as db:

        records = (
            db.query(Emotion)
            .filter(Emotion.user_id == user_id)
            .order_by(
                Emotion.created_at.desc(),
                Emotion.id.desc()
            )
            .limit(limit)
            .all()
        )

        return [
            {
                "id": record.id,
                "session_id": record.session_id,
                "persona": record.persona,
                "emotion": record.emotion,
                "confidence": record.confidence,
                "created_at":
                    record.created_at.isoformat()
            }
            for record in records
        ]


# ==========================================
# SUPPRIMER LES DONNEES EMOTIONNELLES
# ==========================================

def clear_emotion_history(user_id: int):

    with SessionLocal() as db:

        deleted = (
            db.query(Emotion)
            .filter(Emotion.user_id == user_id)
            .delete(synchronize_session=False)
        )

        db.commit()

        return deleted