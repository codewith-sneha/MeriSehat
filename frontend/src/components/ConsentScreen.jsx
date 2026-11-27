
import { useContext } from "react";
import { HandHeart, Check, ArrowLeft } from "lucide-react";

import { LanguageContext } from "../context/LanguageContext";
import AudioButton from "./AudioButton";

export default function ConsentScreen({
  onContinue,
  onDecline,
}) {
  const { t } = useContext(LanguageContext);

  return (
    <div className="max-w-md mx-auto text-center">

      <div className="w-28 h-28 rounded-full
      bg-primary-light text-primary flex
      items-center justify-center mx-auto">
        <HandHeart size={56} strokeWidth={1.5} />
      </div>

      <h1 className="mt-7 text-4xl font-bold">
        {t.welcome}
      </h1>

      <p className="mt-5 text-xl leading-relaxed">
        {t.welcomeMessage}
      </p>

      <p className="mt-4 text-muted leading-relaxed">
        {t.consentMessage}
      </p>

      <div className="flex justify-center mt-6">
        <AudioButton
          text={`${t.welcomeMessage} ${t.consentMessage}`}
          locale={t.locale}
          label={t.listen}
        />
      </div>

      <button
        onClick={onContinue}
        className="mt-10 w-full bg-primary
        hover:bg-primary-dark text-white
        rounded-2xl py-5 text-xl font-semibold
        flex items-center justify-center gap-3"
      >
        <Check size={26} />
        {t.start}
      </button>

      <button
        onClick={onDecline}
        className="mt-4 w-full border border-primary
        text-primary rounded-2xl py-4 text-lg
        flex items-center justify-center gap-3"
      >
        <ArrowLeft size={22} />
        {t.decline}
      </button>

    </div>
  );
}
