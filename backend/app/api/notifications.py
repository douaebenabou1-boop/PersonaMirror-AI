
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.api.auth import get_current_user
from app.models.user import User

from app.services.notification_service import (
    get_or_create_daily_notification,
    mark_notification_as_read,
    get_notification_history,
)


router = APIRouter(
    prefix="/api/notifications",
    tags=["MirrorBoost"]
)


# ==========================================
# SCHEMA DE REQUETE
# ==========================================

class NotificationReadRequest(BaseModel):
    accepted: bool = False


# ==========================================
# GENERER OU RECUPERER LA MISSION DU JOUR
# ==========================================

@router.post("/daily")
def daily_notification(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    notification = get_or_create_daily_notification(
        db=db,
        user_id=current_user.id
    )

    return {
        "has_notification": notification is not None,
        "notification": notification
    }


# ==========================================
# MARQUER LA NOTIFICATION COMME LUE
# ==========================================

@router.patch("/{notification_id}/read")
def read_notification(
    notification_id: int,
    data: NotificationReadRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    notification = mark_notification_as_read(
        db=db,
        user_id=current_user.id,
        notification_id=notification_id,
        accepted=data.accepted
    )

    if notification is None:
        raise HTTPException(
            status_code=404,
            detail="Notification introuvable."
        )

    return {
        "message": "Notification mise à jour.",
        "notification": notification
    }


# ==========================================
# HISTORIQUE DES MINI-MISSIONS
# ==========================================

@router.get("/history")
def notification_history(
    limit: int = Query(default=30, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    return {
        "notifications": get_notification_history(
            db=db,
            user_id=current_user.id,
            limit=limit
        )
    }
