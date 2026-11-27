
import { useContext, useRef, useState } from "react";
import { Mic, ArrowRight, LoaderCircle } from "lucide-react";
import { LanguageContext } from "../context/LanguageContext";
import AudioButton from "./AudioButton";

export default function VoiceQuestion({
  question,
  onSubmit,
  loading = false,
}) {
  const { t } = useContext(LanguageContext);
  const [response, setResponse] = useState("");
  const inputRef = useRef(null);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!response.trim() || loading) return;

    const result = await onSubmit(response.trim());

    // Clear the input only when the request succeeds.
    if (result) {
      setResponse("");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-md mx-auto text-center"
    >
      <h1 className="text-3xl font-semibold leading-relaxed">
        {question}
      </h1>

      <div className="flex justify-center mt-5">
        <AudioButton
          text={question}
          locale={t.locale}
          label={t.listen}
        />
      </div>

      <div className="mt-10">
        <div className="w-44 h-44 bg-primary-light rounded-full
          flex items-center justify-center mx-auto">

          <button
            type="button"
            disabled={loading}
            onClick={() => inputRef.current?.focus()}
            aria-label={t.speak}
            className="w-36 h-36 bg-primary text-white rounded-full
              flex items-center justify-center
              hover:bg-primary-dark disabled:opacity-50"
          >
            {loading ? (
              <LoaderCircle size={48} className="animate-spin" />
            ) : (
              <Mic size={60} strokeWidth={1.7} />
            )}
          </button>
        </div>

        <h2 className="mt-6 text-2xl font-semibold">
          {t.speak}
        </h2>

        <p className="mt-3 text-muted">
          {t.dictationHint}
        </p>
      </div>

      <textarea
        ref={inputRef}
        value={response}
        onChange={(e) => setResponse(e.target.value)}
        disabled={loading}
        placeholder={t.placeholder}
        aria-label={t.placeholder}
        rows={3}
        className="mt-8 w-full bg-white border border-emerald-100
          rounded-2xl p-5 resize-none text-lg"
      />

      <button
        type="submit"
        disabled={!response.trim() || loading}
        className="w-full mt-5 bg-primary text-white py-5
          rounded-2xl text-xl font-medium flex items-center
          justify-center gap-3 disabled:opacity-40"
      >
        {loading ? (
          <LoaderCircle size={24} className="animate-spin" />
        ) : (
          <>
            {t.send}
            <ArrowRight size={24} />
          </>
        )}
      </button>
    </form>
  );
}
