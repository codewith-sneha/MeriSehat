
export function useSpeech() {
  function speak(text, locale = "hi-IN") {
    if (!("speechSynthesis" in window)) {
      return false;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();

    const matchingVoice =
      voices.find((voice) => voice.lang === locale) ||
      voices.find((voice) =>
        voice.lang.startsWith(locale.split("-")[0])
      );

    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }

    utterance.lang = locale;
    utterance.rate = 0.85;
    utterance.pitch = 1;

    window.speechSynthesis.speak(utterance);
    return true;
  }

  function stop() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  return { speak, stop };
}
