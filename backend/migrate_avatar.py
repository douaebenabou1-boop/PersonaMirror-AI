import sqlite3
from pathlib import Path

DATABASE_PATH = (
    Path(__file__).resolve().parent / "personamirror.db"
)

def migrate():
    if not DATABASE_PATH.is_file():
        raise FileNotFoundError(
            f"Base de données introuvable : {DATABASE_PATH}"
        )

    connection = sqlite3.connect(DATABASE_PATH)

    try:
        cursor = connection.cursor()

        cursor.execute("PRAGMA table_info(users)")
        columns = [
            column[1]
            for column in cursor.fetchall()
        ]

        if "avatar_id" in columns:
            print("La colonne avatar_id existe déjà.")
            return

        cursor.execute(
            "ALTER TABLE users "
            "ADD COLUMN avatar_id VARCHAR(50)"
        )

        connection.commit()

        print("Migration réussie !")
        print("Colonne avatar_id ajoutée à users.")

    finally:
        connection.close()


if __name__ == "__main__":
    migrate()