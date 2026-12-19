from datetime import datetime, timezone

from sqlalchemy import (
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
)

from sqlalchemy.orm import relationship

from app.database.database import Base


# ==========================================
# DATE ACTUELLE UTC
# ==========================================

def utc_now():
    return datetime.now(timezone.utc)


# ==========================================
# MODÈLE CONVERSATION
# ==========================================

class Conversation(Base):
    __tablename__ = "conversations"

    id = Column(
        String(36),
        primary_key=True
    )

    # Associer une conversation à un utilisateur
    # nullable=True pour préserver les anciennes conversations
    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=True,
        index=True
    )

    persona = Column(
        String(30),
        nullable=False,
        index=True
    )

    created_at = Column(
        DateTime(timezone=True),
        default=utc_now,
        nullable=False
    )

    # Messages associés à la conversation
    messages = relationship(
        "ConversationMessage",
        back_populates="conversation",
        cascade="all, delete-orphan",
        order_by="ConversationMessage.id"
    )


# ==========================================
# MODÈLE MESSAGE
# ==========================================

class ConversationMessage(Base):
    __tablename__ = "conversation_messages"

    id = Column(
        Integer,
        primary_key=True,
        autoincrement=True
    )

    conversation_id = Column(
        String(36),
        ForeignKey("conversations.id"),
        nullable=False,
        index=True
    )

    role = Column(
        String(20),
        nullable=False
    )

    content = Column(
        Text,
        nullable=False
    )

    created_at = Column(
        DateTime(timezone=True),
        default=utc_now,
        nullable=False
    )

    conversation = relationship(
        "Conversation",
        back_populates="messages"
    )