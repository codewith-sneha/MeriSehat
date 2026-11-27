
import { useState, useRef } from "react";
import { intakeService } from "../services/intakeService";

export function useIntake() {
  const [session, setSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const busyRef = useRef(false);

  // Common API request handler
  async function execute(action) {
    if (busyRef.current) return null;

    busyRef.current = true;
    setLoading(true);
    setError(null);

    try {
      return await action();
    } catch (err) {
      setError(err.message || "Something went wrong.");
      return null;
    } finally {
      busyRef.current = false;
      setLoading(false);
    }
  }

  // Start a new intake session
  async function startIntake(language) {
    return execute(async () => {
      const data = await intakeService.startSession({
        language,
        consent: true,
      });

      setSession(data);

      setMessages(
        data.next_question
          ? [
              {
                role: "assistant",
                text: data.next_question,
              },
            ]
          : []
      );

      return data;
    });
  }

  // Submit patient response
  async function submitResponse(response) {
    if (!session || !response.trim()) return null;

    return execute(async () => {
      const data = await intakeService.submitResponse({
        session_id: session.session_id,
        response: response.trim(),
      });

      setSession(data);

      setMessages((previous) => {
        const updated = [
          ...previous,
          {
            role: "patient",
            text: response.trim(),
          },
        ];

        if (data.next_question) {
          updated.push({
            role: "assistant",
            text: data.next_question,
          });
        }

        return updated;
      });

      return data;
    });
  }

  // Confirm clinical summary
  async function confirmSummary() {
    if (!session) return null;

    return execute(async () => {
      const data = await intakeService.confirmSummary({
        session_id: session.session_id,
        confirmed: true,
      });

      setSession(data);

      return data;
    });
  }

  // Future AI-powered voice correction
  async function correctSummary(correction) {
    if (!session || !correction.trim()) return null;

    return execute(async () => {
      const data = await intakeService.correctSummary({
        session_id: session.session_id,
        correction: correction.trim(),
      });

      setSession(data);

      return data;
    });
  }

  // Reset local intake state
  function resetIntake() {
    if (busyRef.current) return;

    setSession(null);
    setMessages([]);
    setError(null);
  }

  return {
    session,
    messages,
    loading,
    error,

    status: session?.status || "idle",

    currentQuestion:
      session?.next_question || null,

    collectedData:
      session?.collected_data || {},

    missingFields:
      session?.missing_fields || [],

    requiresClarification:
      session?.requires_clarification || false,

    patientSummary:
      session?.patient_summary || null,

    clinicalSummary:
      session?.clinical_summary || null,

    startIntake,
    submitResponse,
    confirmSummary,
    correctSummary,
    resetIntake,

    clearError: () => setError(null),
  };
}
