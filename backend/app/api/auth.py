from datetime import datetime, timedelta, timezone
import os

import jwt
from dotenv import load_dotenv

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
)

from fastapi.security import (
    HTTPBearer,
    HTTPAuthorizationCredentials,
)

from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.user import User
from app.security.password import (
    hash_password,
    verify_password,
)


# ==========================================
# CONFIGURATION
# ==========================================

load_dotenv()

router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"],
)

security = HTTPBearer(auto_error=False)


# ==========================================
# AVATARS DISPONIBLES
# ==========================================

AVAILABLE_AVATARS = {
    "neo",
    "alex",
    "max",
    "luna",
    "nova",
    "maya",
}


# ==========================================
# SCHÉMAS PYDANTIC
# ==========================================

class RegisterRequest(BaseModel):
    email: EmailStr

    password: str = Field(
        min_length=12,
        max_length=128,
    )


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class AvatarUpdateRequest(BaseModel):
    avatar_id: str = Field(
        min_length=1,
        max_length=50,
    )


class UserResponse(BaseModel):
    id: int
    email: EmailStr

    # Avatar sauvegardé dans SQLite
    avatar_id: str | None = None

    model_config = {
        "from_attributes": True
    }


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# ==========================================
# CONFIGURATION JWT
# ==========================================

def get_jwt_secret():
    secret = os.getenv("JWT_SECRET_KEY")

    if not secret:
        raise RuntimeError(
            "JWT_SECRET_KEY doit être configurée."
        )

    return secret


def create_access_token(user_id: int) -> str:
    now = datetime.now(timezone.utc)

    expiration = now + timedelta(hours=2)

    payload = {
        "sub": str(user_id),
        "iat": now,
        "exp": expiration,
    }

    return jwt.encode(
        payload,
        get_jwt_secret(),
        algorithm="HS256",
    )


# ==========================================
# INSCRIPTION
# POST /api/auth/register
# ==========================================

@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(
    data: RegisterRequest,
    db: Session = Depends(get_db),
):
    email = str(data.email).strip().lower()

    existing = db.scalar(
        select(User).where(
            User.email == email
        )
    )

    if existing:
        raise HTTPException(
            status_code=409,
            detail=(
                "Cette adresse e-mail possède "
                "déjà un compte."
            ),
        )

    user = User(
        email=email,
        hashed_password=hash_password(
            data.password
        ),
        avatar_id=None,
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return user


# ==========================================
# CONNEXION
# POST /api/auth/login
# ==========================================

@router.post(
    "/login",
    response_model=TokenResponse,
)
def login(
    data: LoginRequest,
    db: Session = Depends(get_db),
):
    email = str(data.email).strip().lower()

    user = db.scalar(
        select(User).where(
            User.email == email
        )
    )

    if not user or not verify_password(
        data.password,
        user.hashed_password,
    ):
        raise HTTPException(
            status_code=401,
            detail=(
                "E-mail ou mot de passe incorrect."
            ),
        )

    token = create_access_token(user.id)

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user,
    }


# ==========================================
# AUTHENTIFICATION UTILISATEUR
# ==========================================

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(
        security
    ),
    db: Session = Depends(get_db),
):
    if credentials is None:
        raise HTTPException(
            status_code=401,
            detail="Authentification requise.",
            headers={
                "WWW-Authenticate": "Bearer"
            },
        )

    if credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=401,
            detail="Type d'authentification invalide.",
            headers={
                "WWW-Authenticate": "Bearer"
            },
        )

    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            get_jwt_secret(),
            algorithms=["HS256"],
        )

        user_id = int(payload["sub"])

    except (
        jwt.PyJWTError,
        ValueError,
        KeyError,
        TypeError,
    ):
        raise HTTPException(
            status_code=401,
            detail="Session invalide ou expirée.",
            headers={
                "WWW-Authenticate": "Bearer"
            },
        )

    user = db.get(
        User,
        user_id,
    )

    if user is None:
        raise HTTPException(
            status_code=401,
            detail="Utilisateur introuvable.",
            headers={
                "WWW-Authenticate": "Bearer"
            },
        )

    return user


# ==========================================
# RÉCUPÉRER L'UTILISATEUR CONNECTÉ
# GET /api/auth/me
# ==========================================

@router.get(
    "/me",
    response_model=UserResponse,
)
def get_me(
    current_user: User = Depends(
        get_current_user
    ),
):
    return current_user


# ==========================================
# ENREGISTRER OU MODIFIER L'AVATAR
# PUT /api/auth/avatar
# ==========================================

@router.put(
    "/avatar",
    response_model=UserResponse,
)
def update_avatar(
    data: AvatarUpdateRequest,
    current_user: User = Depends(
        get_current_user
    ),
    db: Session = Depends(get_db),
):
    # Normaliser l'identifiant
    avatar_id = data.avatar_id.strip().lower()

    # Vérifier que l'avatar existe
    if avatar_id not in AVAILABLE_AVATARS:
        raise HTTPException(
            status_code=400,
            detail=(
                "Avatar invalide. "
                "Choisissez parmi : "
                "neo, alex, max, luna, nova ou maya."
            ),
        )

    # Sauvegarder le choix dans SQLite
    current_user.avatar_id = avatar_id

    db.add(current_user)
    db.commit()
    db.refresh(current_user)

    return current_user