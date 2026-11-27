
import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import {
  HeartPulse,
  ChevronRight,
  Volume2,
} from "lucide-react";

import { LanguageContext } from "../context/LanguageContext";
import { useSpeech } from "../hooks/useSpeech";

export default function Home() {
  const { setLanguage } = useContext(LanguageContext);
  const { speak } = useSpeech();
  const navigate = useNavigate();

  function chooseLanguage(language) {
    setLanguage(language);
    navigate("/intake");
  }

  return (
    <main className="min-h-dvh bg-background flex
    items-center justify-center px-6 py-10">

      <div className="w-full max-w-sm text-center">

        <div className="w-20 h-20 bg-primary rounded-3xl
        text-white flex items-center justify-center mx-auto">
          <HeartPulse size={44} strokeWidth={1.8} />
        </div>

        <h1 className="text-4xl font-bold mt-5">
          MeriSehat
        </h1>

        <p className="text-muted mt-2">
          आपकी आवाज़, आपकी सेहत
        </p>

        <div className="mt-12">
          <h2 className="text-3xl font-semibold">
            अपनी भाषा चुनें
          </h2>

          <p className="text-muted text-lg mt-2">
            Choose your language
          </p>

          <button
            onClick={() =>
              speak("अपनी भाषा चुनें।", "hi-IN")
            }
            aria-label="Listen to language instructions"
            className="mx-auto mt-5 w-14 h-14 rounded-full
            bg-primary-light text-primary flex items-center
            justify-center"
          >
            <Volume2 size={28} />
          </button>
        </div>

        <div className="mt-8 space-y-4">

          <button
            onClick={() => chooseLanguage("hi")}
            className="w-full bg-white border-2
            border-emerald-100 hover:border-primary
            rounded-2xl p-6 flex items-center
            justify-between text-left"
          >
            <div>
              <p className="text-3xl font-semibold text-primary">
                हिंदी
              </p>
              <p className="text-muted mt-1">
                Hindi / Hinglish
              </p>
            </div>

            <ChevronRight size={28} />
          </button>

          <button
            onClick={() => chooseLanguage("en")}
            className="w-full bg-white border-2
            border-emerald-100 hover:border-primary
            rounded-2xl p-6 flex items-center
            justify-between text-left"
          >
            <div>
              <p className="text-3xl font-semibold text-primary">
                English
              </p>
            </div>

            <ChevronRight size={28} />
          </button>

        </div>

        <p className="mt-10 text-sm text-muted">
          Clinic-assisted voice intake
        </p>

      </div>
    </main>
  );
}
