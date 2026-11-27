
import api from "./api";
import { mockIntakeService } from "./mockIntakeService";

const realIntakeService = {
  // Start a new patient intake session
  async startSession(payload) {
    const { data } = await api.post(
      "/intake/start",
      payload
    );

    return data;
  },

  // Process a patient's response
  async submitResponse(payload) {
    const { data } = await api.post(
      "/intake/respond",
      payload
    );

    return data;
  },

  // Confirm the generated summary
  async confirmSummary(payload) {
    const { data } = await api.post(
      "/intake/confirm",
      payload
    );

    return data;
  },

  // Correct previously collected information
  async correctSummary(payload) {
    const { data } = await api.post(
      "/intake/correct",
      payload
    );

    return data;
  },

  // Retrieve a specific patient session
  async getSession(sessionId) {
    const { data } = await api.get(
      `/intake/${sessionId}`
    );

    return data;
  },

  // Retrieve completed patient intakes
  async getDoctorSessions() {
    const { data } = await api.get(
      "/doctor/sessions"
    );

    return data;
  },

  // Doctor edits or approves a summary
  async updateDoctorSession(sessionId, updates) {
    const { data } = await api.patch(
      `/doctor/sessions/${sessionId}`,
      updates
    );

    return data;
  },
};

const useMock =
  import.meta.env.VITE_USE_MOCK === "true";

export const intakeService = useMock
  ? mockIntakeService
  : realIntakeService;
