
import { useState, useRef, useEffect } from "react";

export function useSpeechRecognition() {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");

  const recognitionRef = useRef(null);
  const silenceTimer = useRef(null);

  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  const supported = Boolean(SpeechRecognition);

  function clearTimer() {
    clearTimeout(silenceTimer.current);
  }

  function start(locale, onTranscript, onComplete) {
    if (!supported || recognitionRef.current) return;

    setError("");
    window.speechSynthesis?.cancel();

    const recognition = new SpeechRecognition();

    recognition.lang = locale;
    recognition.continuous = true;
    recognition.interimResults = true;

    let finalTranscript = "";
    let failed = false;

    function scheduleStop() {
      clearTimer();

      silenceTimer.current = setTimeout(() => {
        recognition.stop();
      }, 2000);
    }

    recognition.onstart = () => {
      setListening(true);
    };

    recognition.onspeechstart = clearTimer;

    recognition.onspeechend = () => {
      if (finalTranscript.trim()) {
        scheduleStop();
      }
    };

    recognition.onresult = (event) => {
      let transcript = "";
      finalTranscript = "";

      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0].transcript;

        transcript += text + " ";

        if (result.isFinal) {
          finalTranscript += text + " ";
        }
      }

      onTranscript(transcript.trim());
      scheduleStop();
    };

    recognition.onerror = (event) => {
      failed = true;
      clearTimer();

      setError(
        event.error === "not-allowed"
          ? "Please allow microphone access."
          : `Speech recognition error: ${event.error}`
      );
    };

    recognition.onend = () => {
      clearTimer();

      if (recognitionRef.current !== recognition) {
        return;
      }

      recognitionRef.current = null;
      setListening(false);

      if (!failed && finalTranscript.trim()) {
        onComplete?.(finalTranscript.trim());
      }
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
      setListening(true);
    } catch {
      recognitionRef.current = null;
      setListening(false);
      setError("Unable to start microphone.");
    }
  }

  function stop() {
    clearTimer();
    recognitionRef.current?.stop();
  }

  useEffect(() => {
    return () => {
      clearTimeout(silenceTimer.current);

      const recognition = recognitionRef.current;
      recognitionRef.current = null;

      recognition?.abort();
    };
  }, []);

  return {
    supported,
    listening,
    error,
    start,
    stop,
  };
}
