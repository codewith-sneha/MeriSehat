let activeUtterance = null;

export function useSpeech() {
  function speak(text, locale = "hi-IN") {
    if (!("speechSynthesis" in window) || !text) {
      return false;
    }

    const synth = window.speechSynthesis;

    const utterance = new SpeechSynthesisUtterance(text);
    const voices = synth.getVoices();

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

    activeUtterance = utterance;

    utterance.onstart = () => {
      console.log("Speech started");
    };

    utterance.onend = () => {
      if (activeUtterance === utterance) {
        activeUtterance = null;
      }
      console.log("Speech completed");
    };

    utterance.onerror = (event) => {
      console.error("Speech error:", event.error);
    };

    synth.resume();
    synth.speak(utterance);

    return true;
  }

  function stop() {
  console.trace("Speech cancellation triggered");
  window.speechSynthesis?.cancel();
  activeUtterance = null;
}

  return { speak, stop };
}