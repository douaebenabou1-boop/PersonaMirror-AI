import json
import time
from contextlib import asynccontextmanager
from starlette.concurrency import run_in_threadpool
from fastapi.responses import StreamingResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from pathlib import Path

from uuid import uuid4
from typing import Literal

from fastapi import FastAPI, HTTPException, Depends, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from ollama import ResponseError

# ==========================================
# BASE DE DONNEES
# ==========================================

from app.database.database import Base, engine, SessionLocal

from app.models.user import User
from app.models.conversation import (
    Conversation,
    ConversationMessage,
)

from app.models.emotion import Emotion
from app.models.notification import Notification

Base.metadata.create_all(bind=engine)

# ==========================================
# AUTHENTIFICATION
# ==========================================

from app.api.auth import (
    router as auth_router,
    get_current_user,
)

# ==========================================
# PROFILS UTILISATEURS
# ==========================================

from app.models.user_profile import UserProfile

from app.services.profile_service import (
    create_profile,
    get_profile,
    delete_profile,
)

# ==========================================
# INTELLIGENCE ARTIFICIELLE
# ==========================================

from app.services.emotion_history_service import (
    get_emotion_stats,
    get_emotion_history,
    clear_emotion_history,
)

from app.services.llm_service import (
    generate_response, generate_response_stream, client, MODEL_NAME,
)
from app.services.emotion_service import detect_emotion
import logging

logger = logging.getLogger(__name__)

from app.services.memory_service import (
    get_history,
    save_exchange,
    clear_history,
    get_user_conversations,
    get_conversation_messages,
)

# ==========================================
# APPLICATION FASTAPI
# ==========================================

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("[STARTUP] Prechargement du modele NLP...")
    start = time.perf_counter()
    try:
        await run_in_threadpool(detect_emotion, "Bonjour")
        print(f"[STARTUP] Modele NLP pret en {time.perf_counter() - start:.2f} secondes.")
    except Exception:
        logger.exception("Echec du prechargement NLP")
    print("[STARTUP] Prechargement du modele Ollama...")
    start = time.perf_counter()
    try:
        await run_in_threadpool(
            client.generate, model=MODEL_NAME, prompt="", keep_alive="30m"
        )
        print(f"[STARTUP] Ollama pret en {time.perf_counter() - start:.2f} secondes.")
    except Exception:
        logger.exception("Echec du prechargement Ollama; le chat pourra reessayer.")
    yield
    print("[SHUTDOWN] Arret de PersonaMirror AI.")


app = FastAPI(
    lifespan=lifespan,
    title="PersonaMirror AI",
    description=(
        "Plateforme de reflexion personnelle "
        "avec quatre personas intelligents, "
        "profil utilisateur et memoire SQLite."
    ),
    version="1.6.0",
)

# ==========================================
# CORS
# ==========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://192.168.11.116:5173",
    ],
    allow_credentials=False,
    allow_methods=[
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
        "OPTIONS",
    ],
    allow_headers=[
        "Content-Type",
        "Authorization",
    ],
)

# ==========================================
# ROUTES AUTHENTIFICATION
# ==========================================

app.include_router(auth_router)
from app.api.notifications import router as notifications_router

app.include_router(notifications_router)

# ==========================================
# MODELE DE REQUETE CHAT
# ==========================================

class MessageRequest(BaseModel):
    message: str = Field(
        min_length=1,
        max_length=3000,
    )

    persona: Literal[
        "future",
        "rational",
        "emotional",
        "creative",
    ] = "rational"

    session_id: str | None = None
    profile_id: str | None = None
    save_emotion: bool = False


# ==========================================
# ACCUEIL
# ==========================================

@app.get("/api/info")
def home():
    return {
        "application": "PersonaMirror AI",
        "version": "1.6.0",
        "status": "running",
        "model": "qwen2.5:3b",
        "memory": "sqlite",
        "personas": [
            "future",
            "rational",
            "emotional",
            "creative",
        ],
    }


# ==========================================
# HEALTH CHECK
# ==========================================

@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": "PersonaMirror AI",
        "memory": "sqlite",
    }


# ==========================================
# CHAT AVEC MEMOIRE PERMANENTE
# ==========================================

def prepare_chat(request: MessageRequest, user_id: int):
    session_id = request.session_id or str(uuid4())

    # Recuperer le profil utilisateur

    profile = None

    if request.profile_id is not None:
        try:
            profile = get_profile(request.profile_id, user_id)
        except PermissionError:
            raise HTTPException(status_code=403, detail="Acces non autorise au profil.")

        if profile is None:
            raise HTTPException(
                status_code=404,
                detail="Profil utilisateur introuvable.",
            )

    # Verifier le proprietaire et le persona

    with SessionLocal() as db:
        existing_conversation = db.get(
            Conversation,
            session_id,
        )

        if existing_conversation is not None:

            if existing_conversation.user_id != user_id:
                raise HTTPException(
                    status_code=403,
                    detail=(
                        "Acces non autorise "
                        "a cette conversation."
                    ),
                )

            if existing_conversation.persona != request.persona:
                raise HTTPException(
                    status_code=409,
                    detail=(
                        "Cette conversation appartient "
                        "a un autre persona."
                    ),
                )

    # Recuperer l'historique

    try:
        history = get_history(
            session_id=session_id,
            user_id=user_id,
        )
    except PermissionError:
        raise HTTPException(
            status_code=403,
            detail="Acces non autorise a l'historique.",
        )

    # Analyse automatique des emotions
    try:
        emotion_result = detect_emotion(request.message)
        detected_emotion = emotion_result["emotion"]
        emotion_confidence = emotion_result["confidence"]
    except Exception:
        logger.exception("Echec de l'analyse NLP")
        emotion_result = {"emotion": "Non déterminée", "confidence": 0.0, "scores": []}
        detected_emotion = "Non déterminée"
        emotion_confidence = 0.0

    return session_id, profile, history, emotion_result


@app.post("/api/chat")
def chat(
    request: MessageRequest,
    current_user: User = Depends(get_current_user),
):

    session_id, profile, history, emotion_result = prepare_chat(request, current_user.id)
    detected_emotion = emotion_result["emotion"]
    emotion_confidence = emotion_result["confidence"]

    # Generer la reponse avec Ollama

    try:
        response = generate_response(
            message=request.message,
            persona=request.persona,
            history=history,
            profile=profile,
            emotion=detected_emotion,
            emotion_confidence=emotion_confidence,
        )

    except (
        ResponseError,
        ConnectionError,
        TimeoutError,
    ) as error:
        raise HTTPException(
            status_code=503,
            detail=(
                "Le service IA est indisponible. "
                "Verifiez que Ollama fonctionne."
            ),
        ) from error

    # Enregistrer les messages dans SQLite

    try:
        save_exchange(
            session_id=session_id,
            user_message=request.message,
            assistant_response=response,
            persona=request.persona,
            user_id=current_user.id,
            emotion=detected_emotion,
            emotion_confidence=emotion_confidence,
            save_emotion=request.save_emotion,
        )

    except PermissionError:
        raise HTTPException(
            status_code=403,
            detail="Acces non autorise.",
        )

    except ValueError as error:
        raise HTTPException(
            status_code=409,
            detail=str(error),
        )

    # Retourner la reponse au frontend

    return {
        "session_id": session_id,
        "user_message": request.message,
        "persona": request.persona,
        "response": response,
        "model": "qwen2.5:3b",
        "memory_enabled": True,
        "memory_storage": "sqlite",
        "profile_enabled": profile is not None,
        "profile_id": request.profile_id,
        "emotion": detected_emotion,
        "emotion_confidence": emotion_confidence,
        "emotion_scores": emotion_result["scores"],
    }


# ==========================================
# LISTER MES CONVERSATIONS
# ==========================================

@app.get("/api/conversations")
def list_conversations(
    current_user: User = Depends(get_current_user),
):

    conversations = get_user_conversations(
        user_id=current_user.id,
    )

    return {
        "conversations": conversations,
    }


# ==========================================
# CONSULTER UNE CONVERSATION
# ==========================================

@app.get("/api/conversations/{session_id}")
def read_conversation(
    session_id: str,
    current_user: User = Depends(get_current_user),
):

    try:
        conversation = get_conversation_messages(
            session_id=session_id,
            user_id=current_user.id,
        )

    except PermissionError:
        raise HTTPException(
            status_code=403,
            detail="Acces non autorise.",
        )

    if conversation is None:
        raise HTTPException(
            status_code=404,
            detail="Conversation introuvable.",
        )

    return conversation


# ==========================================
# SUPPRIMER UNE CONVERSATION
# ==========================================

@app.delete("/api/history/{session_id}")
def delete_history(
    session_id: str,
    current_user: User = Depends(get_current_user),
):

    try:
        clear_history(
            session_id=session_id,
            user_id=current_user.id,
        )

    except PermissionError:
        raise HTTPException(
            status_code=403,
            detail="Suppression non autorisee.",
        )

    return {
        "session_id": session_id,
        "message": "Historique supprime avec succes.",
    }


# ==========================================
# CREER UN PROFIL
# ==========================================

@app.post("/api/profile", status_code=201)
def create_user_profile(
    profile: UserProfile,
    current_user: User = Depends(get_current_user),
):
    profile_id = create_profile(profile, current_user.id)

    return {
        "message": "Profil cree avec succes.",
        "profile_id": profile_id,
        "profile": profile.model_dump(),
    }


# ==========================================
# CONSULTER UN PROFIL
# ==========================================

@app.get("/api/profile/{profile_id}")
def read_user_profile(
    profile_id: str,
    current_user: User = Depends(get_current_user),
):
    try:
        profile = get_profile(profile_id, current_user.id)
    except PermissionError:
        raise HTTPException(status_code=403, detail="Acces non autorise au profil.")

    if profile is None:
        raise HTTPException(
            status_code=404,
            detail="Profil introuvable.",
        )

    return {
        "profile_id": profile_id,
        "profile": profile.model_dump(),
    }


# ==========================================
# SUPPRIMER UN PROFIL
# ==========================================

@app.delete("/api/profile/{profile_id}")
def remove_user_profile(
    profile_id: str,
    current_user: User = Depends(get_current_user),
):
    try:
        deleted = delete_profile(profile_id, current_user.id)
    except PermissionError:
        raise HTTPException(status_code=403, detail="Suppression non autorisee.")

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Profil introuvable.",
        )

    return {
        "message": "Profil supprime avec succes.",
    }


# ==========================================
# STATISTIQUES ET HISTORIQUE EMOTIONNELS
# ==========================================

@app.get("/api/emotions/stats")
def emotion_stats(current_user: User = Depends(get_current_user)):
    return get_emotion_stats(user_id=current_user.id)


@app.get("/api/emotions/history")
def emotion_history(
    limit: int = Query(default=50, ge=1, le=500),
    current_user: User = Depends(get_current_user),
):
    return {
        "history": get_emotion_history(
            user_id=current_user.id,
            limit=limit,
        )
    }


@app.delete("/api/emotions/history")
def delete_emotion_history(current_user: User = Depends(get_current_user)):
    deleted = clear_emotion_history(user_id=current_user.id)
    return {
        "message": "Historique emotionnel supprime avec succes.",
        "deleted": deleted,
    }


# ==========================================
# CHAT STREAMING (SSE)
# ==========================================

def sse(event, **payload):
    return "data: " + json.dumps({"type": event, **payload}, ensure_ascii=False) + "\n\n"


@app.post("/api/chat/stream")
def chat_stream(request: MessageRequest,
                current_user: User = Depends(get_current_user)):
    started = time.perf_counter()
    user_id = current_user.id
    session_id, profile, history, emotion_result = prepare_chat(request, user_id)
    emotion = emotion_result["emotion"]
    confidence = emotion_result["confidence"]

    def events():
        yield sse("meta", session_id=session_id, persona=request.persona,
                  emotion=emotion, emotion_confidence=confidence,
                  emotion_scores=emotion_result["scores"])
        parts = []
        first_token_ms = None
        stream = generate_response_stream(
            message=request.message, persona=request.persona,
            history=history, profile=profile, emotion=emotion,
            emotion_confidence=confidence,
        )
        try:
            for fragment in stream:
                if first_token_ms is None:
                    first_token_ms = round((time.perf_counter() - started) * 1000, 2)
                parts.append(fragment)
                yield sse("delta", content=fragment)
            response = "".join(parts).strip()
            save_exchange(session_id=session_id, user_message=request.message,
                          assistant_response=response, persona=request.persona,
                          user_id=user_id, emotion=emotion,
                          emotion_confidence=confidence,
                          save_emotion=request.save_emotion)
            total_ms = round((time.perf_counter() - started) * 1000, 2)
            logger.info("Streaming TTFT=%s ms total=%s ms", first_token_ms, total_ms)
            yield sse("done", session_id=session_id, response=response,
                      first_token_ms=first_token_ms, total_ms=total_ms)
        except Exception:
            logger.exception("Echec du chat streaming")
            yield sse("error", message="La generation ou la sauvegarde a echoue. Reessayez.")
        finally:
            stream.close()

    return StreamingResponse(events(), media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache",
                                      "X-Accel-Buffering": "no"})


# ==========================================
# FRONTEND REACT - PRODUCTION
# ==========================================

FRONTEND_DIST = Path(__file__).resolve().parents[2] / "frontend" / "dist"

@app.get("/", include_in_schema=False)
def frontend_home():
    index = FRONTEND_DIST / "index.html"
    if index.is_file():
        return FileResponse(index)
    return home()

# Monter les fichiers statiques apres toutes les routes API.
if FRONTEND_DIST.is_dir():
    app.mount("/", StaticFiles(directory=str(FRONTEND_DIST), html=True), name="frontend")
