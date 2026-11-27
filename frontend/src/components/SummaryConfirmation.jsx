
import { useContext } from "react";
import {
  ClipboardCheck,
  Check,
  Mic,
  LoaderCircle,
} from "lucide-react";

import { LanguageContext } from "../context/LanguageContext";
import AudioButton from "./AudioButton";

export default function SummaryConfirmation({
  summary,
  onConfirm,
  onCorrect,
  loading = false,
}) {
  const { t } = useContext(LanguageContext);

  return (
    <section className="max-w-md mx-auto text-center">

      <div className="w-24 h-24 bg-primary-light
        text-primary rounded-full mx-auto flex
        items-center justify-center">

        <ClipboardCheck size={48} />
      </div>

      <h1 className="text-3xl font-semibold mt-6">
        {t.confirm}
      </h1>

      <div className="bg-white border border-emerald-100
        rounded-2xl p-6 mt-6">

        <p className="text-xl leading-relaxed">
          {summary}
        </p>

        <div className="flex justify-center mt-5">
          <AudioButton
            text={summary}
            locale={t.locale}
            label={t.listen}
          />
        </div>
      </div>

      <button
        disabled={loading}
        onClick={onConfirm}
        className="w-full mt-8 bg-primary text-white
          rounded-2xl py-5 text-xl flex items-center
          justify-center gap-3 disabled:opacity-50"
      >
        {loading ? (
          <LoaderCircle className="animate-spin" />
        ) : (
          <Check size={26} />
        )}

        {t.yes}
      </button>

      <button
        disabled={loading}
        onClick={onCorrect}
        className="w-full mt-4 border-2 border-primary
          text-primary rounded-2xl py-5 text-xl
          flex items-center justify-center gap-3
          disabled:opacity-50"
      >
        <Mic size={24} />
        {t.correct}
      </button>

    </section>
  );
}
