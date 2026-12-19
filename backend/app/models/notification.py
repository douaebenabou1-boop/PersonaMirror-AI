from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Boolean,
    DateTime,
    ForeignKey,
    UniqueConstraint,
)

from app.database.database import Base


class Notification(Base):

    __tablename__ = "notifications"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "mission_date",
            name="uq_user_daily_notification",
        ),
    )

    id = Column(
        Integer,
        primary_key=True,
        index=True,
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True,
    )

    emotion = Column(
        String(50),
        nullable=False,
    )

    title = Column(
        String(200),
        nullable=False,
    )

    message = Column(
        Text,
        nullable=False,
    )

    mission = Column(
        Text,
        nullable=False,
    )

    emoji = Column(
        String(30),
        default="✨",
    )

    category = Column(
        String(50),
        default="wellbeing",
    )

    is_read = Column(
        Boolean,
        default=False,
        nullable=False,
    )

    is_accepted = Column(
        Boolean,
        default=False,
        nullable=False,
    )

    mission_date = Column(
        String(10),
        nullable=False,
    )

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
    )

    read_at = Column(
        DateTime(timezone=True),
        nullable=True,
    )