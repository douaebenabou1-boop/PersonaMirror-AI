from sqlalchemy.orm import Session

from app.database.database import SessionLocal
from app.models.conversation import (
    Conversation,
    ConversationMessage,
)

from app.models.emotion import Emotion


MAX_MESSAGES = 12


# ==========================================
# RECUPERER L'HISTORIQUE
# ==========================================

def get_history(
    session_id: str,
    user_id: int | None = None,
) -> list:

    if user_id is None:
        raise PermissionError(
            "Authentification requise."
        )

    with SessionLocal() as db:
        conversation = db.get(Conversation, session_id)

        if conversation is None:
            return []

        if conversation.user_id != user_id:
            raise PermissionError(
                "Acces non autorise a cette conversation."
            )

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


# ==========================================
# SAUVEGARDER UN ECHANGE ET SON EMOTION
# ==========================================

def save_exchange(
    session_id: str,
    user_message: str,
    assistant_response: str,
    persona: str = "rational",
    user_id: int | None = None,
    emotion: str | None = None,
    emotion_confidence: float = 0.0,
    save_emotion: bool = False,
):

    if user_id is None:
        raise ValueError(
            "Un utilisateur authentifie est requis."
        )

    with SessionLocal() as db:

        conversation = db.get(
            Conversation,
            session_id
        )

        if conversation is None:

            conversation = Conversation(
                id=session_id,
                persona=persona,
                user_id=user_id,
            )

            db.add(conversation)
            db.flush()

        else:

            if conversation.user_id != user_id:
                raise PermissionError(
                    "Conversation non autorisee."
                )

            if conversation.persona != persona:
                raise ValueError(
                    "Cette conversation appartient "
                    "a un autre persona."
                )

        # ==================================
        # MESSAGE UTILISATEUR
        # ==================================

        db.add(
            ConversationMessage(
                conversation_id=session_id,
                role="user",
                content=user_message,
            )
        )

        # ==================================
        # REPONSE DE L'AGENT IA
        # ==================================

        db.add(
            ConversationMessage(
                conversation_id=session_id,
                role="assistant",
                content=assistant_response,
            )
        )

        # ==================================
        # SAUVEGARDE DE L'EMOTION
        # ==================================

        if (
            save_emotion
            and emotion
            and emotion != "Non déterminée"
            and 70 <= emotion_confidence <= 100
        ):

            emotion_record = Emotion(
                user_id=user_id,
                session_id=session_id,
                persona=persona,
                emotion=emotion,
                confidence=emotion_confidence,
            )

            db.add(emotion_record)

        # ==================================
        # VALIDATION DE LA TRANSACTION
        # ==================================

        db.commit()


# ==========================================
# SUPPRIMER UNE CONVERSATION
# ==========================================

def clear_history(
    session_id: str,
    user_id: int | None = None,
):

    if user_id is None:
        raise PermissionError(
            "Authentification requise."
        )

    with SessionLocal() as db:

        conversation = db.get(
            Conversation,
            session_id
        )

        if conversation is None:
            return

        if conversation.user_id != user_id:
            raise PermissionError(
                "Suppression non autorisee."
            )

        # Supprimer les emotions associees

        (
            db.query(Emotion)
            .filter(
                Emotion.session_id == session_id,
                Emotion.user_id == user_id,
            )
            .delete(synchronize_session=False)
        )

        # Supprimer la conversation et ses messages

        db.delete(conversation)

        db.commit()


# ==========================================
# LISTER LES CONVERSATIONS
# ==========================================

def get_user_conversations(user_id: int):

    with SessionLocal() as db:

        conversations = (
            db.query(Conversation)
            .filter(
                Conversation.user_id == user_id
            )
            .order_by(
                Conversation.created_at.desc()
            )
            .all()
        )

        return [
            {
                "id": conversation.id,
                "persona": conversation.persona,
                "created_at": (
                    conversation.created_at.isoformat()
                    if conversation.created_at
                    else None
                ),
            }
            for conversation in conversations
        ]


# ==========================================
# RECUPERER LES MESSAGES D'UNE CONVERSATION
# ==========================================

def get_conversation_messages(
    session_id: str,
    user_id: int,
):

    with SessionLocal() as db:

        conversation = db.get(
            Conversation,
            session_id
        )

        if conversation is None:
            return None

        if conversation.user_id != user_id:
            raise PermissionError(
                "Acces non autorise."
            )

        messages = (
            db.query(ConversationMessage)
            .filter(
                ConversationMessage.conversation_id
                == session_id
            )
            .order_by(
                ConversationMessage.id.asc()
            )
            .all()
        )

        return {
            "id": conversation.id,
            "persona": conversation.persona,
            "messages": [
                {
                    "id": message.id,
                    "role": message.role,
                    "content": message.content,
                    "created_at": (
                        message.created_at.isoformat()
                        if message.created_at
                        else None
                    ),
                }
                for message in messages
            ],
        }