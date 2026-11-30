
from typing import Literal
from pydantic import BaseModel, Field


class StartIntakeRequest(BaseModel):
    language: Literal["hi", "en"]
    consent: bool


class PatientResponseRequest(BaseModel):
    session_id: str
    response: str = Field(min_length=1, max_length=5000)


class ConfirmSummaryRequest(BaseModel):
    session_id: str
    confirmed: bool


class CorrectSummaryRequest(BaseModel):
    session_id: str

    field: Literal[
        "chief_complaint",
        "duration",
        "medications",
        "allergies",
        "medical_history",
    ]

    correction: str = Field(
        min_length=1,
        max_length=5000,
    )


class DoctorUpdateRequest(BaseModel):
    chief_complaint: str | None = None
    duration: str | None = None
    medications: str | None = None
    allergies: str | None = None
    medical_history: str | None = None

    verification_status: Literal[
        "pending", "verified"
    ] | None = None
