
import { useContext, useEffect } from "react";
import { HandHeart, Check, ArrowLeft } from "lucide-react";

import { LanguageContext } from "../context/LanguageContext";
import { useSpeech } from "../hooks/useSpeech";
import AudioButton from "./AudioButton";

export default function ConsentScreen({
  onContinue,
  onDecline,
}) {
  const { t } = useContext(LanguageContext);
  const { speak, stop } = useSpeech();

  // Automatically read the welcome and consent message.
  useEffect(() => {
    const timer = setTimeout(() => {
      speak(
        `${t.welcome} ${t.welcomeMessage} ${t.consentMessage}`,
        t.locale
      );
    }, 300);

    return () => clearTimeout(timer);
  }, [t.locale, t.welcome, t.welcomeMessage, t.consentMessage]);

  function handleContinue() {
    stop();
    onContinue();
  }

  function handleDecline() {
    stop();
    onDecline();
  }

  return (
    <div className="max-w-md mx-auto text-center">

      <div className="w-24 h-24 rounded-full
        bg-primary-light text-primary flex
        items-center justify-center mx-auto">
        <HandHeart size={48} strokeWidth={1.5} />
      </div>

      <h1 className="mt-5 text-4xl font-bold">
        {t.welcome}
      </h1>

      <p className="mt-4 text-xl leading-relaxed">
        {t.welcomeMessage}
      </p>

      <p className="mt-3 text-muted leading-relaxed">
        {t.consentMessage}
      </p>

      <div className="flex justify-center mt-5">
        <AudioButton
          text={`${t.welcome} ${t.welcomeMessage} ${t.consentMessage}`}
          locale={t.locale}
          label={t.listen}
        />
      </div>

      <button
        type="button"
        onClick={handleContinue}
        className="mt-6 w-full bg-primary
          hover:bg-primary-dark text-white
          rounded-2xl py-4 text-xl font-semibold
          flex items-center justify-center gap-3"
      >
        <Check size={26} />
        {t.start}
      </button>

      <button
        type="button"
        onClick={handleDecline}
        className="mt-3 w-full border border-primary
          text-primary rounded-2xl py-3 text-lg
          flex items-center justify-center gap-3"
      >
        <ArrowLeft size={22} />
        {t.decline}
      </button>

    </div>
  );
}
