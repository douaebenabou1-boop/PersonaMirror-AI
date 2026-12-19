
from pydantic import BaseModel, Field
from typing import Literal


class UserProfile(BaseModel):
    name: str = Field(
        default="Anonyme",
        max_length=80
    )

    age_range: Literal[
        "18-25", "26-35", "36+"
    ] | None = None

    situation: Literal[
        "etudiant",
        "professionnel",
        "autre"
    ] = "autre"

    goal: str = Field(
        default="",
        max_length=500
    )

    conversation_style: Literal[
        "bienveillant",
        "direct",
        "exploratoire"
    ] = "bienveillant"
