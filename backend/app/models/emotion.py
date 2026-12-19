from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Float,
    CheckConstraint,
)

from app.database.database import Base


# ==========================================
# DATE ACTUELLE UTC
# ==========================================

def utc_now():
    return datetime.now(timezone.utc)


# ==========================================
# MODELE EMOTION
# ==========================================

class Emotion(Base):

    __tablename__ = "emotions"

    __table_args__ = (
        CheckConstraint(
            "confidence >= 0 AND confidence <= 100",
            name="check_emotion_confidence"
        ),
    )

    id = Column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    session_id = Column(
        String(36),
        ForeignKey("conversations.id"),
        nullable=False,
        index=True
    )

    persona = Column(
        String(30),
        nullable=False,
        index=True
    )

    emotion = Column(
        String(50),
        nullable=False,
        index=True
    )

    confidence = Column(
        Float,
        nullable=False
    )

    created_at = Column(
        DateTime(timezone=True),
        default=utc_now,
        nullable=False,
        index=True
    )