
import { Volume2 } from "lucide-react";
import { useSpeech } from "../hooks/useSpeech";

export default function AudioButton({
  text,
  locale,
  label = "Listen",
}) {
  const { speak } = useSpeech();

  return (
    <button
      type="button"
      onClick={() => speak(text, locale)}
      className="flex items-center justify-center gap-3
      px-5 py-4 rounded-xl bg-primary-light
      text-primary font-medium min-h-14"
    >
      <Volume2 size={25} />
      {label}
    </button>
  );
}
