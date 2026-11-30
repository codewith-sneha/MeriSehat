
import json
import uuid
from datetime import datetime, timezone

from fastapi import HTTPException
from app.database import get_db
from app.services.llm_service import (
    extract_intake_fields,
    build_clinical_summary,
)

FIELDS = [
    "chief_complaint",
    "duration",
    "medications",
    "allergies",
    "medical_history",
]

QUESTIONS = {
    "hi": [
        "आज आपको क्या परेशानी हो रही है?",
        "यह परेशानी कब से है?",
        "क्या आपने कोई दवा ली है?",
        "क्या आपको किसी दवा से एलर्जी है?",
        "क्या आपको पहले से कोई बीमारी है?",
    ],
    "en": [
        "What health problems are you experiencing today?",
        "How long have you had these symptoms?",
        "Have you taken any medication?",
        "Do you have any medication allergies?",
        "Do you have any existing medical conditions?",
    ],
}

LABELS = {
    "hi": [
        "परेशानी",
        "कब से",
        "दवाइयाँ",
        "एलर्जी",
        "पुरानी बीमारी",
    ],
    "en": [
        "Health concern",
        "Duration",
        "Medications",
        "Allergies",
        "Medical history",
    ],
}


def now():
    return datetime.now(timezone.utc).isoformat()


def serialize_session(row):
    session = dict(row)

    session["consent"] = bool(session["consent"])

    session["collected_data"] = json.loads(
        session["collected_data"]
    )

    if session["clinical_summary"]:
        session["clinical_summary"] = json.loads(
            session["clinical_summary"]
        )

    index = session["question_index"]

    session["next_question"] = (
        QUESTIONS[session["language"]][index]
        if session["status"] == "in_progress"
        and index < len(FIELDS)
        else None
    )

    session["missing_fields"] = [
        field for field in FIELDS
        if not session["collected_data"].get(field)
    ]

    session["requires_clarification"] = False

    return session


def fetch_session(db, session_id):
    row = db.execute(
        "SELECT * FROM intake_sessions WHERE session_id = ?",
        (session_id,),
    ).fetchone()

    if not row:
        raise HTTPException(
            status_code=404,
            detail="Intake session not found.",
        )

    return serialize_session(row)


def get_session(session_id):
    with get_db() as db:
        return fetch_session(db, session_id)


def start_session(language, consent):

    if not consent:
        raise HTTPException(
            status_code=400,
            detail="Patient consent is required.",
        )

    if language not in QUESTIONS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported language.",
        )

    session_id = str(uuid.uuid4())

    collected_data = {
        field: None for field in FIELDS
    }

    with get_db() as db:
        db.execute(
            """
            INSERT INTO intake_sessions (
                session_id,
                language,
                consent,
                status,
                question_index,
                collected_data,
                created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                session_id,
                language,
                int(consent),
                "in_progress",
                0,
                json.dumps(
                    collected_data,
                    ensure_ascii=False,
                ),
                now(),
            ),
        )

        return fetch_session(db, session_id)


def generate_summary(language, collected_data):
    ai_result = build_clinical_summary(language, collected_data)

    if ai_result and isinstance(ai_result.get("clinical_fields"), dict):
        patient_summary = ai_result.get("patient_summary") or ". ".join(
            f"{LABELS[language][i]}: {collected_data.get(f) or '—'}"
            for i, f in enumerate(FIELDS)
        )
        clinical_fields = {
            field: ai_result["clinical_fields"].get(field) or collected_data.get(field)
            for field in FIELDS
        }
        clinical_summary = {
            **clinical_fields,
            "triage_level": ai_result.get("triage_level", "routine"),
            "red_flags": ai_result.get("red_flags", []),
            "verification_status": "pending",
        }
        return patient_summary, clinical_summary

    # Fallback if GROQ_API_KEY is unset or API fails
    patient_summary = ". ".join(
        f"{LABELS[language][index]}: "
        f"{collected_data.get(field) or '—'}"
        for index, field in enumerate(FIELDS)
    )
    clinical_summary = {
        **collected_data,
        "triage_level": "routine",
        "red_flags": [],
        "verification_status": "pending",
    }
    return patient_summary, clinical_summary

INVALID_PLACEHOLDERS = {"null", "none", "n/a", "na", "unknown", "not mentioned", ""}


def submit_response(session_id, response):
    response = response.strip()

    if not response:
        raise HTTPException(
            status_code=400,
            detail="Response cannot be empty.",
        )

    with get_db() as db:
        db.execute("BEGIN IMMEDIATE")
        session = fetch_session(db, session_id)

        if session["status"] != "in_progress":
            raise HTTPException(
                status_code=409,
                detail="Session is not accepting responses.",
            )

        index = session["question_index"]
        collected_data = session["collected_data"]
        current_field = FIELDS[index]

        ai_extract = extract_intake_fields(
            session["language"],
            current_field,
            collected_data,
            response,
        )

        # 1. If LLM explicitly flagged the answer as vague/off-topic, re-ask without advancing
        if ai_extract and ai_extract.get("requires_clarification"):
            session["requires_clarification"] = True
            reask = (ai_extract.get("next_question") or "").strip()
            session["next_question"] = reask or QUESTIONS[session["language"]][index]
            return session

        # 2. Safely merge only genuinely extracted fields
        extracted = (ai_extract or {}).get("extracted") or {}
        for field in FIELDS:
            value = extracted.get(field)
            if isinstance(value, str):
                cleaned = value.strip()
                if cleaned.lower() not in INVALID_PLACEHOLDERS:
                    collected_data[field] = cleaned

        # 3. Only fall back to raw text if Groq is offline; otherwise re-ask if current_field wasn't answered
        if ai_extract is None:
            collected_data[current_field] = response
        elif not collected_data.get(current_field):
            session["requires_clarification"] = True
            reask = (ai_extract.get("next_question") or "").strip()
            session["next_question"] = reask or QUESTIONS[session["language"]][index]
            return session

        # 4. Advance to the next genuinely missing field
        next_index = next(
            (i for i, f in enumerate(FIELDS) if not collected_data.get(f)),
            len(FIELDS),
        )

        status = "in_progress"
        patient_summary = None
        clinical_summary = None

        if next_index >= len(FIELDS):
            status = "awaiting_confirmation"
            patient_summary, clinical_summary = generate_summary(
                session["language"],
                collected_data,
            )

        db.execute(
            """
            UPDATE intake_sessions
            SET question_index = ?,
                collected_data = ?,
                status = ?,
                patient_summary = ?,
                clinical_summary = ?,
                updated_at = ?
            WHERE session_id = ?
            """,
            (
                next_index,
                json.dumps(collected_data, ensure_ascii=False),
                status,
                patient_summary,
                json.dumps(clinical_summary, ensure_ascii=False)
                if clinical_summary
                else None,
                now(),
                session_id,
            ),
        )

        updated_session = fetch_session(db, session_id)

        # Use the LLM's adaptive question when still in progress
        if (
            status == "in_progress"
            and ai_extract
            and isinstance(ai_extract.get("next_question"), str)
            and ai_extract["next_question"].strip()
        ):
            updated_session["next_question"] = ai_extract["next_question"].strip()

        return updated_session
    
def confirm_summary(session_id, confirmed):

    if not confirmed:
        raise HTTPException(
            status_code=400,
            detail="Patient confirmation is required.",
        )

    with get_db() as db:
        db.execute("BEGIN IMMEDIATE")
        session = fetch_session(db, session_id)

        if session["status"] != "awaiting_confirmation":
            raise HTTPException(
                status_code=409,
                detail="Summary is not ready for confirmation.",
            )

        db.execute(
            """
            UPDATE intake_sessions
            SET status = ?,
                completed_at = ?,
                updated_at = ?
            WHERE session_id = ?
            """,
            (
                "completed",
                now(),
                now(),
                session_id,
            ),
        )

        return fetch_session(db, session_id)

def correct_summary(session_id, field, correction):

    correction = correction.strip()

    if field not in FIELDS or not correction:
        raise HTTPException(
            status_code=400,
            detail="Invalid correction.",
        )

    with get_db() as db:

        db.execute("BEGIN IMMEDIATE")

        session = fetch_session(db, session_id)

        if session["status"] != "awaiting_confirmation":
            raise HTTPException(
                status_code=409,
                detail="Summary cannot be corrected at this stage.",
            )

        collected_data = session["collected_data"]

        collected_data[field] = correction

        patient_summary, clinical_summary = generate_summary(
            session["language"],
            collected_data,
        )

        db.execute(
            """
            UPDATE intake_sessions
            SET collected_data = ?,
                patient_summary = ?,
                clinical_summary = ?,
                updated_at = ?
            WHERE session_id = ?
            """,
            (
                json.dumps(
                    collected_data,
                    ensure_ascii=False,
                ),
                patient_summary,
                json.dumps(
                    clinical_summary,
                    ensure_ascii=False,
                ),
                now(),
                session_id,
            ),
        )

        return fetch_session(db, session_id)
