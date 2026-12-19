
from datetime import datetime, timedelta, timezone
from collections import defaultdict
import unicodedata

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.emotion import Emotion
from app.models.notification import Notification
from app.services.llm_service import generate_mirrorboost_advice


# ==========================================
# CONFIGURATION MIRRORBOOST
# ==========================================

HISTORY_DAYS = 7
MIN_CONFIDENCE = 70
MAX_EMOTIONS = 50
MIN_EMOTIONS = 3


def normalize_emotion(value: str) -> str:

    return "".join(
        char
        for char in unicodedata.normalize(
            "NFD", value.strip().lower()
        )
        if unicodedata.category(char) != "Mn"
    )


# ==========================================
# ANALYSE EMOTIONNELLE RECENTE
# ==========================================

def analyze_recent_emotions(
    db: Session,
    user_id: int
):

    start_date = (
        datetime.now(timezone.utc)
        - timedelta(days=HISTORY_DAYS)
    )

    records = (
        db.query(Emotion)
        .filter(
            Emotion.user_id == user_id,
            Emotion.created_at >= start_date,
            Emotion.confidence >= MIN_CONFIDENCE
        )
        .order_by(
            Emotion.created_at.desc(),
            Emotion.id.desc()
        )
        .limit(MAX_EMOTIONS)
        .all()
    )

    scores = defaultdict(float)
    counts = defaultdict(int)
    labels = {}

    excluded = {
        "non determinee",
        "neutralite",
        "neutre",
        "neutral",
        "unknown"
    }

    for record in records:

        key = normalize_emotion(record.emotion)

        if not key or key in excluded:
            continue

        scores[key] += record.confidence
        counts[key] += 1
        labels[key] = record.emotion

    total = sum(counts.values())

    if total < MIN_EMOTIONS:
        return None

    dominant = max(scores, key=scores.get)

    # Eviter de tirer une conclusion
    # a partir d'une seule emotion isolee.
    if counts[dominant] < 2:
        return None

    if scores[dominant] / sum(scores.values()) < 0.5:
        return None

    return {
        "dominant_emotion": labels[dominant],
        "total_emotions": total,
        "distribution": dict(counts),
        "weighted_scores": dict(scores)
    }


# ==========================================
# SERIALISATION DES NOTIFICATIONS
# ==========================================

def serialize_notification(notification):

    return {
        "id": notification.id,
        "emotion": notification.emotion,
        "title": notification.title,
        "message": notification.message,
        "mission": notification.mission,
        "emoji": notification.emoji,
        "category": notification.category,
        "is_read": notification.is_read,
        "is_accepted": notification.is_accepted,
        "mission_date": notification.mission_date,
        "created_at": (
            notification.created_at.isoformat()
            if notification.created_at
            else None
        )
    }


# ==========================================
# GENERATION DE LA NOTIFICATION DU JOUR
# ==========================================

def get_or_create_daily_notification(
    db: Session,
    user_id: int
):

    today = datetime.now(
        timezone.utc
    ).date().isoformat()

    # Verifier si une notification existe deja

    existing = (
        db.query(Notification)
        .filter(
            Notification.user_id == user_id,
            Notification.mission_date == today
        )
        .first()
    )

    if existing:

        if existing.is_read:
            return None

        return serialize_notification(existing)

    # Analyser les emotions recentes

    analysis = analyze_recent_emotions(
        db=db,
        user_id=user_id
    )

    # Aucun historique suffisant

    if analysis is None:
        return None

    emotion = analysis["dominant_emotion"]

    # Generer un conseil avec Ollama

    advice = generate_mirrorboost_advice(emotion)

    # Enregistrer la notification

    notification = Notification(
        user_id=user_id,
        emotion=emotion,
        title=advice["title"][:200],
        message=advice["message"],
        mission=advice["mission"],
        emoji=advice["emoji"][:30],
        category=advice["category"][:50],
        mission_date=today,
        is_read=False,
        is_accepted=False
    )

    db.add(notification)

    try:

        db.commit()
        db.refresh(notification)

    except IntegrityError:

        db.rollback()

        existing = (
            db.query(Notification)
            .filter(
                Notification.user_id == user_id,
                Notification.mission_date == today
            )
            .first()
        )

        if existing is None:
            raise

        if existing.is_read:
            return None

        return serialize_notification(existing)

    return serialize_notification(notification)


# ==========================================
# MARQUER UNE NOTIFICATION COMME LUE
# ==========================================

def mark_notification_as_read(
    db: Session,
    user_id: int,
    notification_id: int,
    accepted: bool = False
):

    notification = (
        db.query(Notification)
        .filter(
            Notification.id == notification_id,
            Notification.user_id == user_id
        )
        .first()
    )

    if notification is None:
        return None

    if not notification.is_read:

        notification.is_read = True
        notification.is_accepted = accepted
        notification.read_at = datetime.now(
            timezone.utc
        )

        db.commit()
        db.refresh(notification)

    return serialize_notification(notification)


# ==========================================
# HISTORIQUE DES NOTIFICATIONS
# ==========================================

def get_notification_history(
    db: Session,
    user_id: int,
    limit: int = 30
):

    notifications = (
        db.query(Notification)
        .filter(
            Notification.user_id == user_id
        )
        .order_by(
            Notification.created_at.desc(),
            Notification.id.desc()
        )
        .limit(limit)
        .all()
    )

    return [
        serialize_notification(notification)
        for notification in notifications
    ]
