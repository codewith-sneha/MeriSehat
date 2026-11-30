
import json
from urllib.request import Request, urlopen
from urllib.error import HTTPError

BASE_URL = "http://localhost:8000"


def request(method, endpoint, payload=None):

    data = (
        json.dumps(payload).encode("utf-8")
        if payload is not None
        else None
    )

    req = Request(
        BASE_URL + endpoint,
        data=data,
        headers={"Content-Type": "application/json"},
        method=method,
    )

    with urlopen(req, timeout=10) as response:
        return json.loads(response.read().decode("utf-8"))


def expect_error(method, endpoint, payload, status):

    try:
        request(method, endpoint, payload)
    except HTTPError as error:
        assert error.code == status
        return

    raise AssertionError("Expected an HTTP error")


def test_intake():

    # 1. Health check
    health = request("GET", "/health")
    assert health["status"] == "healthy"
    print("PASS: Backend health")

    # 2. Consent validation
    expect_error(
        "POST",
        "/intake/start",
        {"language": "en", "consent": False},
        400,
    )
    print("PASS: Consent validation")

    # 3. Start patient intake
    session = request(
        "POST",
        "/intake/start",
        {
            "language": "en",
            "consent": True,
        },
    )

    session_id = session["session_id"]

    assert session["status"] == "in_progress"
    assert session["next_question"]

    print("PASS: Session creation")
    print("Session ID:", session_id)

    # 4. Submit fictional patient responses
    answers = [
        "I have a mild headache",
        "For two days",
        "No medication taken",
        "No known allergies",
        "No existing medical conditions",
    ]

    for index, answer in enumerate(answers):

        session = request(
            "POST",
            "/intake/respond",
            {
                "session_id": session_id,
                "response": answer,
            },
        )

        assert session["question_index"] == index + 1

        print(f"PASS: Response {index + 1}")

    # 5. Verify generated summary
    assert session["status"] == "awaiting_confirmation"
    assert session["patient_summary"]
    assert session["clinical_summary"]

    print("PASS: Summary generation")

    # 6. Correct patient information
    session = request(
        "POST",
        "/intake/correct",
        {
            "session_id": session_id,
            "field": "duration",
            "correction": "For three days",
        },
    )

    assert session["collected_data"]["duration"] == "For three days"

    assert "For three days" in session["patient_summary"]

    print("PASS: Summary correction")

    # 7. Confirm summary
    session = request(
        "POST",
        "/intake/confirm",
        {
            "session_id": session_id,
            "confirmed": True,
        },
    )

    assert session["status"] == "completed"

    print("PASS: Patient confirmation")

    # 8. Retrieve completed sessions
    sessions = request("GET", "/doctor/sessions")

    assert any(
        item["session_id"] == session_id
        for item in sessions
    )

    print("PASS: Doctor dashboard retrieval")

    # 9. Doctor verification
    session = request(
        "PATCH",
        f"/doctor/sessions/{session_id}",
        {"verification_status": "verified"},
    )

    assert (
        session["clinical_summary"]["verification_status"]
        == "verified"
    )

    print("PASS: Doctor verification")

    # 10. Verify stored session
    session = request(
        "GET",
        f"/intake/{session_id}",
    )

    assert session["status"] == "completed"

    assert (
        session["clinical_summary"]["verification_status"]
        == "verified"
    )

    print("PASS: Stored session retrieval")

    # 11. Hindi support
    hindi = request(
        "POST",
        "/intake/start",
        {
            "language": "hi",
            "consent": True,
        },
    )

    assert hindi["language"] == "hi"

    assert hindi["next_question"] == (
        "आज आपको क्या परेशानी हो रही है?"
    )

    print("PASS: Hindi intake")

    print("\nALL BACKEND TESTS PASSED")


if __name__ == "__main__":
    test_intake()
