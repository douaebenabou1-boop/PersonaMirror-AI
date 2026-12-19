
from uuid import uuid4

from sqlalchemy.orm import Session

from app.database.database import SessionLocal
from app.models.conversation import (
    Conversation,
    ConversationMessage,
)

MAX_MESSAGES = 12


def get_history(session_id: str) -> list:
    with SessionLocal() as db:
        conversation = db.get(Conversation, session_id)

        if conversation is None:
            return []

        messages = (
            db.query(ConversationMessage)
            .filter(
                ConversationMessage.conversation_id
                == session_id
            )
            .order_by(ConversationMessage.id.desc())
            .limit(MAX_MESSAGES)
            .all()
        )

        return [
            {
                "role": item.role,
                "content": item.content,
            }
            for item in reversed(messages)
        ]


def save_exchange(
    session_id: str,
    user_message: str,
    assistant_response: str,
    persona: str = "rational",
):
    with SessionLocal() as db:
        conversation = db.get(Conversation, session_id)

        if conversation is None:
            conversation = Conversation(
                id=session_id,
                persona=persona,
            )

            db.add(conversation)

        db.add(
            ConversationMessage(
                conversation_id=session_id,
                role="user",
                content=user_message,
            )
        )

        db.add(
            ConversationMessage(
                conversation_id=session_id,
                role="assistant",
                content=assistant_response,
            )
        )

        db.commit()


def clear_history(session_id: str):
    with SessionLocal() as db:
        conversation = db.get(Conversation, session_id)

        if conversation is not None:
            db.delete(conversation)
            db.commit()
