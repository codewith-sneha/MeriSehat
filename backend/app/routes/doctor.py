
import json

from fastapi import APIRouter, HTTPException

from app.database import get_db
from app.schemas import DoctorUpdateRequest
from app.services.intake_service import (
    serialize_session,
    fetch_session,
    now,
)

router = APIRouter(
    prefix="/doctor",
    tags=["Doctor Dashboard"],
)


@router.get("/sessions")
def get_doctor_sessions():

    with get_db() as db:

        rows = db.execute(
            """
            SELECT * FROM intake_sessions
            WHERE status = 'completed'
            ORDER BY completed_at DESC
            """
        ).fetchall()

        return [
            serialize_session(row)
            for row in rows
        ]


@router.patch("/sessions/{session_id}")
def update_doctor_session(
    session_id: str,
    payload: DoctorUpdateRequest,
):

    with get_db() as db:

        db.execute("BEGIN IMMEDIATE")

        session = fetch_session(db, session_id)

        if session["status"] != "completed":
            raise HTTPException(
                status_code=409,
                detail="Patient intake is not completed.",
            )

        updates = payload.model_dump(
            exclude_unset=True,
            exclude_none=True,
        )

        clinical_summary = session["clinical_summary"]

        clinical_summary.update(updates)

        # Require verification again if clinical fields
        # are edited without explicit verification.
        if (
            any(key != "verification_status" for key in updates)
            and "verification_status" not in updates
        ):
            clinical_summary["verification_status"] = "pending"

        db.execute(
            """
            UPDATE intake_sessions
            SET clinical_summary = ?,
                updated_at = ?
            WHERE session_id = ?
            """,
            (
                json.dumps(
                    clinical_summary,
                    ensure_ascii=False,
                ),
                now(),
                session_id,
            ),
        )

        return fetch_session(db, session_id)
