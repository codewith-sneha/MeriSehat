import json
import os
from dotenv import load_dotenv
from groq import Groq

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-20b")

_client = Groq(api_key=GROQ_API_KEY) if GROQ_API_KEY else None


def _call_json(system_prompt: str, user_prompt: str) -> dict | None:
    """Calls Groq in JSON mode and returns a parsed dict, or None on failure."""
    if not _client:
        return None
    try:
        completion = _client.chat.completions.create(
            model=GROQ_MODEL,
            temperature=0.1,
            response_format={"type": "json_object"},
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
        )
        return json.loads(completion.choices[0].message.content)
    except Exception as exc:
        print(f"[LLM Warning] Falling back to scripted mode: {exc}")
        return None


def extract_intake_fields(
    language: str,
    current_field: str,
    collected_data: dict,
    patient_response: str,
) -> dict | None:
    lang_name = "Hindi" if language == "hi" else "English"
    missing_fields = [k for k, v in collected_data.items() if not v]

    system_prompt = (
        "You are a warm, attentive clinical intake assistant. "
        "Valid fields: chief_complaint, duration, medications, allergies, medical_history.\n"
        "RULES:\n"
        "1. Extract ONLY information the patient explicitly stated in their latest response.\n"
        "2. NEVER guess or pre-fill unmentioned fields. Leave unmentioned fields as JSON null (never the string 'null' or 'N/A').\n"
        "3. Only record 'None reported' for a field if the patient explicitly said no/none/nothing for THAT specific topic.\n"
        "4. If the patient's answer does NOT address current_field (for example, they repeat their stomach pain "
        "when asked about allergies, medications, or medical_history), leave current_field as null, set "
        f"requires_clarification=true, briefly empathize in {lang_name}, and politely re-ask about current_field "
        "in next_question.\n"
        "5. Otherwise, set requires_clarification=false and write a natural, empathetic next_question in "
        f"{lang_name} that briefly acknowledges what they just said and asks about the NEXT still-missing field.\n"
        "Reply with JSON only."
    )

    user_prompt = json.dumps(
        {
            "language": lang_name,
            "current_field": current_field,
            "already_collected": collected_data,
            "still_missing": missing_fields,
            "patient_response": patient_response,
            "output_schema": {
                "extracted": {
                    "chief_complaint": None,
                    "duration": None,
                    "medications": None,
                    "allergies": None,
                    "medical_history": None,
                },
                "requires_clarification": False,
                "next_question": "string or null (null only if all 5 fields are now filled)",
            },
        },
        ensure_ascii=False,
    )
    return _call_json(system_prompt, user_prompt)

def build_clinical_summary(language: str, collected_data: dict) -> dict | None:
    """
    Generates:
      - patient_summary in the patient's language (hi or en)
      - clinical_summary translated into clean medical English
      - triage_level ('routine' | 'urgent' | 'emergency') and red_flags list
    """
    lang_name = "Hindi" if language == "hi" else "English"
    system_prompt = (
        "You are a clinical triage and documentation assistant. "
        "Given patient intake data (which may be in Hindi or English), produce:\n"
        f"1. patient_summary: A clear, warm 2-3 sentence summary in {lang_name} for the patient to confirm.\n"
        "2. clinical_fields: All 5 fields translated into concise, professional medical English.\n"
        "3. triage_level: One of 'routine', 'urgent', or 'emergency' based on red-flag symptoms "
        "(e.g., chest pain, severe shortness of breath, sudden weakness/slurred speech, uncontrolled bleeding = emergency).\n"
        "4. red_flags: A list of detected red-flag warning signs in English (empty list if none).\n"
        "Do not invent symptoms. Reply with JSON only."
    )
    user_prompt = json.dumps(
        {
            "patient_language": lang_name,
            "collected_data": collected_data,
            "output_schema": {
                "patient_summary": "string",
                "clinical_fields": {
                    "chief_complaint": "string",
                    "duration": "string",
                    "medications": "string",
                    "allergies": "string",
                    "medical_history": "string",
                },
                "triage_level": "routine | urgent | emergency",
                "red_flags": ["string"],
            },
        },
        ensure_ascii=False,
    )
    return _call_json(system_prompt, user_prompt)