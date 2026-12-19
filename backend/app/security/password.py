
from pwdlib import PasswordHash

password_hash = PasswordHash.recommended()


def hash_password(password: str) -> str:
    """Transformer un mot de passe en hash sécurisé."""
    return password_hash.hash(password)


def verify_password(
    plain_password: str,
    hashed_password: str
) -> bool:
    """Vérifier un mot de passe lors de la connexion."""
    return password_hash.verify(
        plain_password,
        hashed_password
    )
