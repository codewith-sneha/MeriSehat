
import {
  useContext,
  useState,
  useEffect,
  useRef,
} from "react";

import {
  Mic,
  Square,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";

import { LanguageContext } from "../context/LanguageContext";
import { useSpeechRecognition } from "../hooks/useSpeechRecognition";
import AudioButton from "./AudioButton";

export default function VoiceQuestion({
  question,
  onSubmit,
  loading = false,
}) {
  const { t, language } = useContext(LanguageContext);

  const [response, setResponse] = useState("");
  const submittingRef = useRef(false);


  const {
    supported,
    listening,
    error,
    start,
    stop,
  } = useSpeechRecognition();

  const isHindi = language === "hi";

  // Automatically speak each new question.
 
  async function submitAnswer(answer) {
    if (
      !answer.trim() ||
      loading ||
      submittingRef.current
    ) {
      return;
    }

    submittingRef.current = true;

    try {
      const result = await onSubmit(answer.trim());

      if (result) {
        setResponse("");
      }
    } finally {
      submittingRef.current = false;
    }
  }

  function handleMicrophone() {
    if (listening) {
      stop();
    } else {
      start(
        t.locale,
        setResponse,
        (transcript) => submitAnswer(transcript)
      );
    }
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (!listening) {
      submitAnswer(response);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-md mx-auto text-center"
    >
      <h1 className="text-2xl font-semibold leading-relaxed">
        {question}
      </h1>

      <div className="flex justify-center mt-3">
        {!listening && !loading && (
          <AudioButton
            text={question}
            locale={t.locale}
            label={t.listen}
          />
        )}
      </div>

      <div className="mt-5">
        <div
          className={`w-32 h-32 rounded-full flex
          items-center justify-center mx-auto
          ${
            listening
              ? "bg-red-100 animate-pulse"
              : "bg-primary-light"
          }`}
        >
          <button
            type="button"
            disabled={loading || !supported}
            onClick={handleMicrophone}
            aria-label={
              listening
                ? "Stop recording"
                : "Start recording"
            }
            className={`w-28 h-28 text-white rounded-full
              flex items-center justify-center
              disabled:opacity-50
              ${
                listening
                  ? "bg-red-500"
                  : "bg-primary hover:bg-primary-dark"
              }`}
          >
            {loading ? (
              <LoaderCircle
                size={36}
                className="animate-spin"
              />
            ) : listening ? (
              <Square size={32} />
            ) : (
              <Mic size={44} strokeWidth={1.7} />
            )}
          </button>
        </div>

        <h2 className="mt-4 text-xl font-semibold">
          {loading
            ? isHindi
              ? "आपकी जानकारी भेज रहे हैं..."
              : "Submitting your response..."
            : listening
              ? isHindi
                ? "सुन रहे हैं..."
                : "Listening..."
              : isHindi
                ? "अपना जवाब दें"
                : "Speak your answer"}
        </h2>

        <p className="mt-2 text-sm text-muted">
          {listening
            ? isHindi
              ? "बोलना बंद करने पर जवाब अपने आप भेजा जाएगा"
              : "Your answer will be sent when you pause"
            : isHindi
              ? "बोलने के लिए माइक दबाएं"
              : "Tap the microphone to speak"}
        </p>
      </div>

      {error && (
        <p role="alert" className="mt-3 text-red-600">
          {error}
        </p>
      )}

      {!supported && (
        <p className="mt-3 text-sm text-amber-700">
          Voice recognition unavailable.
          Please type your answer.
        </p>
      )}

      <textarea
        value={response}
        onChange={(e) => setResponse(e.target.value)}
        disabled={loading || listening}
        placeholder={t.placeholder}
        aria-label={t.placeholder}
        rows={2}
        className="mt-5 w-full bg-white
          border border-emerald-100 rounded-xl
          p-4 resize-none text-base"
      />

      <button
        type="submit"
        disabled={
          !response.trim() || loading || listening
        }
        className="w-full mt-3 bg-primary text-white
          py-3 rounded-xl text-lg font-medium
          flex items-center justify-center gap-3
          disabled:opacity-40"
      >
        {loading ? (
          <LoaderCircle
            size={22}
            className="animate-spin"
          />
        ) : (
          <>
            {t.send}
            <ArrowRight size={22} />
          </>
        )}
      </button>

      <p className="text-xs text-muted mt-3">
        {isHindi
          ? "आप चाहें तो लिखकर भी जवाब दे सकते हैं।"
          : "You can also type your answer."}
      </p>
    </form>
  );
}
