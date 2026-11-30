
import { useContext, useState } from "react";

import {
  ClipboardCheck,
  Check,
  Mic,
  Square,
  LoaderCircle,
  ArrowLeft,
} from "lucide-react";

import { LanguageContext } from "../context/LanguageContext";
import { useSpeechRecognition } from "../hooks/useSpeechRecognition";
import { useSpeech } from "../hooks/useSpeech";
import AudioButton from "./AudioButton";

const FIELDS = [
  {
    key: "chief_complaint",
    en: "Health concern",
    hi: "परेशानी",
  },
  {
    key: "duration",
    en: "Duration",
    hi: "परेशानी कब से है",
  },
  {
    key: "medications",
    en: "Medications",
    hi: "दवाइयाँ",
  },
  {
    key: "allergies",
    en: "Allergies",
    hi: "एलर्जी",
  },
  {
    key: "medical_history",
    en: "Medical history",
    hi: "पुरानी बीमारी",
  },
];

export default function SummaryConfirmation({
  summary,
  collectedData = {},
  onConfirm,
  onCorrect,
  loading = false,
}) {
  const { t, language } = useContext(LanguageContext);
  const isHindi = language === "hi";

  const [editing, setEditing] = useState(false);
  const [field, setField] = useState("");
  const [correction, setCorrection] = useState("");

  const { speak, stop: stopSpeech } = useSpeech();

  const {
    supported,
    listening,
    error,
    start,
    stop,
  } = useSpeechRecognition();

  function openCorrection() {
    setEditing(true);
    setField("");
    setCorrection("");

    stopSpeech();

    speak(
      isHindi
        ? "आप कौन सी जानकारी बदलना चाहते हैं?"
        : "Which information would you like to correct?",
      t.locale
    );
  }

  function selectField(key) {
    setField(key);
    setCorrection("");
    stopSpeech();

    speak(
      isHindi
        ? "कृपया सही जानकारी बोलें।"
        : "Please tell us the correct information.",
      t.locale
    );
  }

  function handleMicrophone() {
    if (listening) {
      stop();
      return;
    }

    start(
      t.locale,
      setCorrection,
      (transcript) => setCorrection(transcript)
    );
  }

  async function saveCorrection() {
    if (
      !field ||
      !correction.trim() ||
      loading ||
      listening
    ) return;

    const result = await onCorrect(
      field,
      correction.trim()
    );

    if (result) {
      setEditing(false);
      setField("");
      setCorrection("");
    }
  }

  function cancelCorrection() {
    if (listening) return;

    stopSpeech();
    setEditing(false);
    setField("");
    setCorrection("");
  }

  // Correction screen
  if (editing) {
    return (
      <section className="max-w-md mx-auto">

        <button
          type="button"
          onClick={cancelCorrection}
          disabled={loading || listening}
          className="flex items-center gap-2
          text-primary mb-4"
        >
          <ArrowLeft size={20} />
          {isHindi ? "वापस जाएं" : "Back"}
        </button>

        <h1 className="text-2xl font-bold text-center">
          {isHindi
            ? "क्या बदलना चाहते हैं?"
            : "What would you like to correct?"}
        </h1>

        <div className="mt-5 space-y-2">
          {FIELDS.map((item) => (
            <button
              key={item.key}
              type="button"
              disabled={loading || listening}
              onClick={() => selectField(item.key)}
              className={`w-full text-left
                rounded-xl p-3 border transition
                ${
                  field === item.key
                    ? "border-primary bg-primary-light"
                    : "border-emerald-100 bg-white"
                }`}
            >
              <p className="font-semibold">
                {isHindi ? item.hi : item.en}
              </p>

              <p className="text-sm text-muted mt-1 break-words">
                {collectedData[item.key] || "—"}
              </p>
            </button>
          ))}
        </div>

        {field && (
          <div className="mt-5 text-center">

            <p className="font-semibold">
              {isHindi
                ? "सही जानकारी बोलें या लिखें"
                : "Speak or type the correct information"}
            </p>

            <button
              type="button"
              onClick={handleMicrophone}
              disabled={loading || !supported}
              aria-label={
                listening
                  ? "Stop recording"
                  : "Start recording"
              }
              className={`w-20 h-20 rounded-full
                flex items-center justify-center
                mx-auto mt-3 text-white
                disabled:opacity-50
                ${
                  listening
                    ? "bg-red-500 animate-pulse"
                    : "bg-primary"
                }`}
            >
              {listening
                ? <Square size={30} />
                : <Mic size={36} />}
            </button>

            {listening && (
              <p className="text-sm mt-2 text-muted">
                {isHindi ? "सुन रहे हैं..." : "Listening..."}
              </p>
            )}

            {error && (
              <p role="alert" className="text-sm text-red-600 mt-2">
                {error}
              </p>
            )}

            {!supported && (
              <p className="text-sm text-muted mt-2">
                {isHindi
                  ? "कृपया अपना जवाब लिखें।"
                  : "Please type your answer."}
              </p>
            )}

            <textarea
              rows={2}
              value={correction}
              disabled={loading || listening}
              onChange={(e) =>
                setCorrection(e.target.value)
              }
              placeholder={
                isHindi
                  ? "सही जानकारी यहाँ लिखें..."
                  : "Enter the correct information..."
              }
              aria-label={
                isHindi ? "सही जानकारी" : "Correct information"
              }
              className="w-full mt-4 p-3 bg-white
              border border-emerald-100 rounded-xl
              resize-none"
            />

            <button
              type="button"
              onClick={saveCorrection}
              disabled={
                !correction.trim() ||
                loading ||
                listening
              }
              className="w-full mt-3 bg-primary
                text-white rounded-xl py-3
                font-semibold flex items-center
                justify-center gap-2
                disabled:opacity-40"
            >
              {loading
                ? <LoaderCircle className="animate-spin" />
                : <Check size={22} />}

              {isHindi
                ? "जानकारी अपडेट करें"
                : "Save correction"}
            </button>

          </div>
        )}
      </section>
    );
  }

  // Summary confirmation screen
  return (
    <section className="max-w-md mx-auto text-center">

      <div className="w-20 h-20 bg-primary-light
        text-primary rounded-full mx-auto flex
        items-center justify-center">
        <ClipboardCheck size={40} />
      </div>

      <h1 className="text-2xl font-semibold mt-4">
        {t.confirm}
      </h1>

      <div className="bg-white border border-emerald-100
        rounded-2xl p-4 mt-4 text-left">

        {FIELDS.map((item) => (
          <div
            key={item.key}
            className="py-2 border-b
            border-emerald-50 last:border-0"
          >
            <p className="text-sm text-muted">
              {isHindi ? item.hi : item.en}
            </p>

            <p className="font-medium break-words">
              {collectedData[item.key] || "—"}
            </p>
          </div>
        ))}

        <div className="flex justify-center mt-3">
          <AudioButton
            text={summary}
            locale={t.locale}
            label={t.listen}
          />
        </div>
      </div>

      <button
        type="button"
        disabled={loading}
        onClick={onConfirm}
        className="w-full mt-4 bg-primary text-white
          rounded-xl py-3 text-lg flex items-center
          justify-center gap-3 disabled:opacity-50"
      >
        {loading
          ? <LoaderCircle className="animate-spin" />
          : <Check size={24} />}

        {t.yes}
      </button>

      <button
        type="button"
        disabled={loading}
        onClick={openCorrection}
        className="w-full mt-3 border-2 border-primary
          text-primary rounded-xl py-3 text-lg
          flex items-center justify-center gap-3
          disabled:opacity-50"
      >
        <Mic size={22} />
        {t.correct}
      </button>

    </section>
  );
}
