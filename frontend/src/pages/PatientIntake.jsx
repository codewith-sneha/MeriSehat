
import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  HeartPulse,
  ArrowLeft,
  CircleCheck,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

// Context
import { LanguageContext } from "../context/LanguageContext";

// Components
import ConsentScreen from "../components/ConsentScreen";
import VoiceQuestion from "../components/VoiceQuestion";
import SummaryConfirmation from "../components/SummaryConfirmation";

// Hooks
import { useIntake } from "../hooks/useIntake";
import { useSpeech } from "../hooks/useSpeech";

export default function PatientIntake() {
  const navigate = useNavigate();

  const { language, t } = useContext(LanguageContext);
  const { speak, stop } = useSpeech();

  const {
    status,
    currentQuestion,
    patientSummary,
    loading,
    error,
    startIntake,
    submitResponse,
    confirmSummary,
    resetIntake,
    clearError,
  } = useIntake();

  const [notice, setNotice] = useState("");

  // Start patient intake after consent
  async function handleStart() {
    const result = await startIntake(language);

    if (result?.next_question) {
      speak(result.next_question, t.locale);
    }
  }

  // Submit patient's dictated response
  async function handleResponse(response) {
    stop();
    setNotice("");

    const result = await submitResponse(response);

    if (!result) return null;

    // Read summary when all information is collected
    if (result.status === "awaiting_confirmation") {
      speak(
        `${result.patient_summary} ${t.confirm}`,
        t.locale
      );
    }

    // Otherwise, read the next question
    else if (result.next_question) {
      speak(result.next_question, t.locale);
    }

    return result;
  }

  // Confirm patient summary
  async function handleConfirm() {
    stop();

    const result = await confirmSummary();

    if (result?.status === "completed") {
      setNotice("");

      speak(
        `${t.completed} ${t.completedMessage}`,
        t.locale
      );
    }
  }

  // Voice correction placeholder
  function handleCorrection() {
    const message =
      language === "hi"
        ? "जानकारी बदलने की सुविधा अभी उपलब्ध नहीं है।"
        : "Voice correction is not available yet.";

    setNotice(message);
    speak(message, t.locale);
  }

  // Return to language selection
  function goHome() {
    stop();
    resetIntake();
    navigate("/");
  }

  return (
    <div className="min-h-dvh bg-background text-heading">

      {/* Header */}
      <header className="max-w-2xl mx-auto px-6 py-5 flex items-center justify-between">

        <button
          type="button"
          onClick={goHome}
          disabled={loading}
          aria-label={t.back}
          className="w-12 h-12 rounded-full bg-white flex items-center justify-center disabled:opacity-50"
        >
          <ArrowLeft size={25} />
        </button>

        <div className="flex items-center gap-2 text-primary font-bold text-xl">
          <HeartPulse size={26} />
          MeriSehat
        </div>

        <div className="w-12" />

      </header>

      {/* Main content */}
      <main className="px-6 py-10">

        {/* Error handling */}
        {error && (
          <div
            role="alert"
            className="max-w-md mx-auto mb-6 bg-red-50 border border-red-200 text-red-800 rounded-xl p-4"
          >
            <div className="flex items-center gap-3">
              <AlertCircle size={22} />

              <p>
                {language === "hi"
                  ? "कुछ समस्या हुई। कृपया दोबारा कोशिश करें।"
                  : "Something went wrong. Please try again."}
              </p>
            </div>

            <button
              type="button"
              onClick={clearError}
              className="mt-3 underline"
            >
              {language === "hi"
                ? "बंद करें"
                : "Dismiss"}
            </button>
          </div>
        )}

        {/* Step 1: Consent */}
        {status === "idle" && (
          loading ? (
            <div
              role="status"
              className="flex flex-col items-center gap-4"
            >
              <LoaderCircle
                size={45}
                className="animate-spin text-primary"
              />

              <p className="text-lg text-muted">
                {language === "hi"
                  ? "कृपया प्रतीक्षा करें..."
                  : "Please wait..."}
              </p>
            </div>
          ) : (
            <ConsentScreen
              onContinue={handleStart}
              onDecline={goHome}
            />
          )
        )}

        {/* Step 2: Voice conversation */}
        {status === "in_progress" && (
          <VoiceQuestion
            question={currentQuestion}
            onSubmit={handleResponse}
            loading={loading}
          />
        )}

        {/* Step 3: Patient summary confirmation */}
        {status === "awaiting_confirmation" && (
          <SummaryConfirmation
            summary={patientSummary}
            onConfirm={handleConfirm}
            onCorrect={handleCorrection}
            loading={loading}
          />
        )}

        {/* Correction or system notice */}
        {notice && (
          <div
            role="status"
            className="max-w-md mx-auto mt-6 bg-primary-light rounded-xl p-4 text-center"
          >
            {notice}
          </div>
        )}

        {/* Step 4: Intake completed */}
        {status === "completed" && (
          <section className="max-w-md mx-auto text-center">

            <div className="w-32 h-32 bg-primary-light rounded-full flex items-center justify-center mx-auto text-primary">
              <CircleCheck size={70} strokeWidth={1.6} />
            </div>

            <h1 className="text-4xl font-bold mt-8">
              {t.completed}
            </h1>

            <p className="text-xl leading-relaxed mt-5">
              {t.completedMessage}
            </p>

            <button
              type="button"
              onClick={() =>
                speak(t.completedMessage, t.locale)
              }
              className="mt-6 text-primary underline text-lg"
            >
              {t.listen}
            </button>

            <button
              type="button"
              onClick={goHome}
              className="mt-10 w-full bg-primary hover:bg-primary-dark text-white rounded-2xl py-5 text-xl font-medium"
            >
              {t.back}
            </button>

          </section>
        )}

      </main>
    </div>
  );
}
