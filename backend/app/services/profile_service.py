from threading import Lock
from uuid import uuid4

from app.models.user_profile import UserProfile


profiles: dict[str, tuple[int, UserProfile]] = {}
lock = Lock()


def create_profile(profile: UserProfile, user_id: int) -> str:
    profile_id = str(uuid4())

    with lock:
        profiles[profile_id] = (user_id, profile)

    return profile_id


def get_profile(profile_id: str, user_id: int):
    with lock:
        record = profiles.get(profile_id)

        if record is None:
            return None

        owner_id, profile = record

        if owner_id != user_id:
            raise PermissionError("Acces non autorise au profil.")

        return profile


def delete_profile(profile_id: str, user_id: int) -> bool:
    with lock:
        record = profiles.get(profile_id)

        if record is None:
            return False

        owner_id, _ = record

        if owner_id != user_id:
            raise PermissionError("Suppression non autorisee.")

        del profiles[profile_id]

        return True