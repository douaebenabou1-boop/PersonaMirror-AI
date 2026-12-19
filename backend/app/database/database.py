
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker


# Dossier backend
BASE_DIR = Path(__file__).resolve().parents[2]

# Emplacement de la base de données
DATABASE_PATH = BASE_DIR / "personamirror.db"

DATABASE_URL = f"sqlite:///{DATABASE_PATH.as_posix()}"


# Moteur SQLAlchemy
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)


# Gestion des sessions
SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False
)


# Classe de base pour les futurs modèles
class Base(DeclarativeBase):
    pass


# Fournir une session à FastAPI
def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()
