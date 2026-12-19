from sqlalchemy import inspect, text

from app.database.database import engine


def migrate():
    inspector = inspect(engine)

    if not inspector.has_table("conversations"):
        print("Table conversations introuvable.")
        return

    columns = {
        column["name"]
        for column in inspector.get_columns("conversations")
    }

    with engine.begin() as connection:
        if "user_id" not in columns:
            connection.execute(
                text(
                    "ALTER TABLE conversations "
                    "ADD COLUMN user_id INTEGER "
                    "REFERENCES users(id)"
                )
            )

            print("Colonne user_id ajoutée.")
        else:
            print("Colonne user_id déjà présente.")

        connection.execute(
            text(
                "CREATE INDEX IF NOT EXISTS "
                "ix_conversations_user_id "
                "ON conversations(user_id)"
            )
        )

    print("Migration terminée avec succès.")


if __name__ == "__main__":
    migrate()