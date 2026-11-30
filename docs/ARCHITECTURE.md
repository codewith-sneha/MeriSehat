
# MeriSehat — Technical Architecture

## Architecture Overview

MeriSehat follows a client-server architecture with a React frontend, FastAPI backend, and SQLite database.

## Frontend

The frontend handles:

- Language selection
- Patient consent
- Spoken questions
- Speech recognition
- Pause-based automatic submission
- Patient summary confirmation
- Voice and text-based corrections
- Doctor dashboard

## Backend

The FastAPI backend handles:

- Session creation
- Request validation
- Intake state management
- Rule-based question progression
- Structured summary generation
- Patient corrections
- Record confirmation
- Doctor review and verification

## Intake State Machine

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> InProgress: Consent accepted
    InProgress --> InProgress: Answer submitted
    InProgress --> AwaitingConfirmation: Intake complete
    AwaitingConfirmation --> AwaitingConfirmation: Correction
    AwaitingConfirmation --> Completed: Patient confirms
    Completed --> [*]
```

## Data Model

Each intake session includes:

- Unique session identifier
- Preferred language
- Consent status
- Intake status
- Question index
- Collected patient information
- Patient-confirmed summary
- Clinical intake summary
- Verification status
- Creation and completion timestamps

## Information Collected

1. Chief complaint
2. Duration
3. Medications
4. Allergies
5. Medical history

## Doctor Workflow

Only completed patient sessions are available in the doctor dashboard.

Doctors can review and edit clinical intake fields and mark records as verified.

The patient-confirmed summary remains separate from subsequent doctor edits.

## Deployment

```mermaid
flowchart LR
    A[Browser] --> B[Vercel Frontend]
    B -->|HTTPS REST API| C[Render FastAPI]
    C --> D[(SQLite)]
```

CORS configuration permits the deployed frontend to communicate with the backend.

## Scalability Roadmap

- Replace SQLite with managed PostgreSQL.
- Introduce secure patient and clinician authentication.
- Implement role-based access control.
- Introduce encrypted storage and audit logging.
- Integrate adaptive intake and additional languages.
- Evaluate speech recognition accuracy in clinical settings.

## Prototype Boundaries

This prototype collects patient-reported information.

It does not perform diagnosis, treatment recommendations, emergency triage, or medical decision-making.

Public deployments must use fictional data only.
