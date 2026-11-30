
# MeriSehat

### Healthcare begins with being understood.

A bilingual, voice-first patient intake platform designed to make pre-consultation communication more accessible in India.

[Live Demo](https://meri-sehat-ashy.vercel.app) |
[Doctor Portal](https://meri-sehat-ashy.vercel.app/doctor) |
[API Documentation](https://merisehat.onrender.com/docs)

## The Problem

Traditional patient intake forms can create barriers for patients who struggle with typing, English-language interfaces, digital literacy, or communicating their health concerns.

Doctors also need to collect basic medical information during consultations, leaving less time for meaningful patient interaction.

MeriSehat addresses this communication gap through a guided voice-first intake experience.

## Our Solution

MeriSehat enables patients to describe their health concerns in Hindi or English using their voice.

The platform collects patient-reported information, generates a structured summary, allows patients to review and correct their information, and delivers confirmed records to a doctor dashboard.

## Key Features

### Patient Experience

- Hindi and English language support
- Spoken intake questions
- Browser-based speech recognition
- Automatic response submission after a short pause
- Manual text input as an alternative
- Structured patient summaries
- Voice and text-based summary correction
- Patient consent and confirmation

### Doctor Experience

- Dashboard for completed patient intakes
- Structured clinical intake information
- Patient-confirmed summary
- Editable clinical records
- Record verification
- Pending and verified record tracking

## How It Works

1. Patient selects a preferred language.
2. Patient reviews and accepts consent.
3. MeriSehat asks guided intake questions.
4. Patient responds using voice or text.
5. The backend generates a structured summary.
6. Patient reviews and corrects the information.
7. Patient confirms the summary.
8. Doctor reviews, edits, and verifies the record.

## System Architecture

```mermaid
flowchart TD
    A[Patient] --> B[React Voice Interface]
    B --> C[Web Speech API]
    C --> B
    B --> D[FastAPI Backend]
    D --> E[Rule-Based Intake Engine]
    E --> F[(SQLite Database)]
    F --> G[Doctor API]
    G --> H[Doctor Dashboard]
```

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | FastAPI, Python |
| Database | SQLite |
| Speech Recognition | Web Speech API |
| Text-to-Speech | Speech Synthesis API |
| API Communication | Axios, REST |
| Validation | Pydantic |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |
| Version Control | Git and GitHub |

## Project Structure

```text
MeriSehat/
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   │   ├── intake.py
│   │   │   └── doctor.py
│   │   ├── services/
│   │   │   └── intake_service.py
│   │   ├── database.py
│   │   ├── schemas.py
│   │   └── main.py
│   ├── tests/
│   │   └── test_intake.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   ├── .env.example
│   └── vercel.json
├── docs/
└── README.md
```

## Run Locally

### Prerequisites

- Python 3.12
- Node.js and npm
- Git
- Google Chrome recommended
- Microphone access and internet connection for voice recognition

### Clone the Repository

```bash
git clone https://github.com/codewith-sneha/MeriSehat.git
cd MeriSehat
```

### Backend Setup

```bash
cd backend

python3 -m venv .venv

source .venv/bin/activate

pip install -r requirements.txt

python -m uvicorn app.main:app --reload --port 8000
```

Backend: http://localhost:8000

Swagger documentation: http://localhost:8000/docs

For Windows, activate the virtual environment using:

```bash
.venv\Scripts\activate
```

### Frontend Setup

Open a separate terminal from the repository root:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Environment configuration:

```env
VITE_USE_MOCK=false
VITE_API_BASE_URL=http://localhost:8000
```

Frontend: http://localhost:5173

Doctor dashboard: http://localhost:5173/doctor

No private API keys are required to run the prototype.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /health | Backend health check |
| POST | /intake/start | Start patient intake |
| POST | /intake/respond | Submit patient response |
| POST | /intake/correct | Correct patient information |
| POST | /intake/confirm | Confirm patient summary |
| GET | /intake/{session_id} | Retrieve patient session |
| GET | /doctor/sessions | Retrieve completed intakes |
| PATCH | /doctor/sessions/{session_id} | Edit or verify a record |

## Testing

With the backend running locally:

```bash
cd backend
python tests/test_intake.py
```

The integration tests cover session creation, consent validation, response collection, summary generation, correction, confirmation, doctor retrieval, verification, and Hindi intake initialization.

Tests generate fictional demonstration records.

## Live Deployment

- Frontend: https://meri-sehat-ashy.vercel.app
- Backend: https://merisehat.onrender.com
- API Docs: https://merisehat.onrender.com/docs

## Target Users

- Patients who prefer speaking over typing
- Hindi-speaking patients
- Patients with limited digital literacy
- Outpatient clinics
- Doctors and healthcare reception teams

## Future Roadmap

### Phase 1 — Prototype

- Bilingual voice intake
- Structured patient summaries
- Patient confirmation and correction
- Doctor review dashboard

### Phase 2 — Enhanced Intelligence

- Symptom-based adaptive questioning
- Medical terminology normalization
- Additional Indian language support
- Wispr Flow integration, subject to developer access

### Phase 3 — Clinical Pilot

- Secure authentication
- Role-based access control
- Durable database infrastructure
- Medical report ingestion
- Privacy and security assessment
- Clinical workflow validation

## Current Limitations

- Intake questions are rule-based rather than LLM-generated.
- Direct Wispr API integration is not implemented.
- Speech recognition depends on browser support and may require internet connectivity.
- Automatic audio playback can be restricted by browser policies.
- The prototype does not provide diagnosis, treatment, or clinical decision-making.
- Authentication and production-grade data protection are not implemented.
- Hosted SQLite data may be lost following service restarts or redeployments.

## Privacy and Safety

MeriSehat is a hackathon prototype.

Use fictional patient information only. The public demonstration does not implement production-grade healthcare privacy or authentication controls.

Browser speech recognition may use external speech-processing services.

All patient-reported information requires review by a qualified healthcare professional.

## Built For

Scaler × Wispr Flow Hackathon

MeriSehat aims to make healthcare communication more accessible through voice-first technology.
