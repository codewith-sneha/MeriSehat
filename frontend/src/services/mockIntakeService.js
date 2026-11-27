
const sessions = new Map();

const fields = [
  "chief_complaint",
  "duration",
  "medications",
  "allergies",
  "medical_history",
];

const questions = {
  hi: [
    "आज आपको क्या परेशानी हो रही है?",
    "यह परेशानी कब से है?",
    "क्या आपने कोई दवा ली है?",
    "क्या आपको किसी दवा से एलर्जी है?",
    "क्या आपको पहले से कोई बीमारी है?",
  ],

  en: [
    "How are you feeling today?",
    "How long have you had these symptoms?",
    "Have you taken any medication?",
    "Do you have any medication allergies?",
    "Do you have any existing medical conditions?",
  ],
};

const labels = {
  hi: [
    "परेशानी",
    "कब से",
    "दवाइयाँ",
    "एलर्जी",
    "पुरानी बीमारी",
  ],
  en: [
    "Health concern",
    "Duration",
    "Medications",
    "Allergies",
    "Medical history",
  ],
};

const wait = () =>
  new Promise((resolve) => setTimeout(resolve, 500));

function getSession(sessionId) {
  const session = sessions.get(sessionId);

  if (!session) {
    throw new Error("Intake session not found.");
  }

  return session;
}

function generateSummary(session) {
  session.patient_summary = fields
    .map(
      (field, index) =>
        `${labels[session.language][index]}: ${
          session.collected_data[field] || "—"
        }`
    )
    .join(". ");

  session.clinical_summary = {
    ...session.collected_data,
    verification_status: "pending",
  };
}

export const mockIntakeService = {
  // Start a session
  async startSession({ language, consent }) {
    await wait();

    if (!consent) {
      throw new Error("Consent is required.");
    }

    if (!questions[language]) {
      throw new Error("Unsupported language.");
    }

    const sessionId = crypto.randomUUID();

    const session = {
      session_id: sessionId,
      language,
      consent,

      status: "in_progress",
      questionIndex: 0,

      next_question: questions[language][0],

      collected_data: {
        chief_complaint: null,
        duration: null,
        medications: null,
        allergies: null,
        medical_history: null,
      },

      missing_fields: [...fields],

      requires_clarification: false,
      patient_summary: null,
      clinical_summary: null,

      created_at: new Date().toISOString(),
    };

    sessions.set(sessionId, session);

    return structuredClone(session);
  },

  // Process patient response
  async submitResponse({ session_id, response }) {
    await wait();

    const session = getSession(session_id);

    if (session.status !== "in_progress") {
      throw new Error(
        "Session is not accepting responses."
      );
    }

    if (!response?.trim()) {
      throw new Error("Response is required.");
    }

    const currentField =
      fields[session.questionIndex];

    session.collected_data[currentField] =
      response.trim();

    session.questionIndex += 1;

    session.missing_fields = fields.filter(
      (field) => !session.collected_data[field]
    );

    // Check whether all questions are completed
    if (session.questionIndex >= fields.length) {
      session.status = "awaiting_confirmation";
      session.next_question = null;

      generateSummary(session);
    } else {
      session.next_question =
        questions[session.language][
          session.questionIndex
        ];
    }

    return structuredClone(session);
  },

  // Confirm patient summary
  async confirmSummary({
    session_id,
    confirmed,
  }) {
    await wait();

    const session = getSession(session_id);

    if (session.status !== "awaiting_confirmation") {
      throw new Error("Summary is not ready.");
    }

    if (!confirmed) {
      throw new Error(
        "Patient confirmation is required."
      );
    }

    session.status = "completed";

    session.completed_at =
      new Date().toISOString();

    return structuredClone(session);
  },

  // Placeholder for future Gemini-powered corrections
  async correctSummary() {
    await wait();

    throw new Error(
      "Voice correction requires the AI backend."
    );
  },

  // Retrieve a session
  async getSession(sessionId) {
    await wait();

    return structuredClone(
      getSession(sessionId)
    );
  },

  // Retrieve completed sessions
  async getDoctorSessions() {
    await wait();

    return structuredClone(
      [...sessions.values()].filter(
        (session) =>
          session.status === "completed"
      )
    );
  },

  // Update clinical summary
  async updateDoctorSession(
    sessionId,
    updates
  ) {
    await wait();

    const session = getSession(sessionId);

    if (session.status !== "completed") {
      throw new Error(
        "Patient intake is not completed."
      );
    }

    session.clinical_summary = {
      ...session.clinical_summary,
      ...updates,
    };

    session.updated_at =
      new Date().toISOString();

    return structuredClone(session);
  },
};
