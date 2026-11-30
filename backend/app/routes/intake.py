
from fastapi import APIRouter
from app.schemas import CorrectSummaryRequest

from app.schemas import (
    StartIntakeRequest,
    PatientResponseRequest,
    ConfirmSummaryRequest,
)

from app.services import intake_service


router = APIRouter(
    prefix="/intake",
    tags=["Patient Intake"],
)

@router.post("/correct")
def correct(payload: CorrectSummaryRequest):

    return intake_service.correct_summary(
        payload.session_id,
        payload.field,
        payload.correction,
    )

@router.post("/start")
def start_intake(payload: StartIntakeRequest):

    return intake_service.start_session(
        payload.language,
        payload.consent,
    )


@router.post("/respond")
def respond(payload: PatientResponseRequest):

    return intake_service.submit_response(
        payload.session_id,
        payload.response,
    )


@router.post("/confirm")
def confirm(payload: ConfirmSummaryRequest):

    return intake_service.confirm_summary(
        payload.session_id,
        payload.confirmed,
    )


@router.get("/{session_id}")
def retrieve_session(session_id: str):

    return intake_service.get_session(session_id)
