import { useEffect, useRef, useState } from "react";
import type { GameId } from "./painter";

export type Chapter = GameId | "intro" | "one" | "two" | "three" | "end";

export function useAudio() {
  const [muted, setMuted] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [failed, setFailed] = useState(false);
  const [voice] = useState(() => new Audio());
  const context = useRef<AudioContext | null>(null);
  useEffect(() => {
    voice.onended = () => setSpeaking(false);
    return () => {
      voice.pause();
      void context.current?.close();
    };
  }, [voice]);

  function stop() {
    voice.pause();
    setSpeaking(false);
    setFailed(false);
  }
  function narrate(id: Chapter, enabled = !muted) {
    stop();
    if (!enabled) return;
    voice.src =
      document.getElementById("voice-" + id)?.textContent ||
      import.meta.env.BASE_URL + "voice/" + id + ".mp3";
    setSpeaking(true);
    void voice.play().catch((error: DOMException) => {
      if (error.name === "AbortError") return;
      setSpeaking(false);
      setFailed(true);
    });
  }
  function tone(hz: number) {
    if (muted || !window.AudioContext) return;
    const audio = (context.current ??= new AudioContext());
    const osc = audio.createOscillator(),
      gain = audio.createGain();
    osc.frequency.value = hz;
    osc.connect(gain);
    gain.connect(audio.destination);
    gain.gain.value = 0.065;
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.16);
    osc.start();
    osc.stop(audio.currentTime + 0.16);
  }
  return { muted, setMuted, speaking, failed, stop, narrate, tone };
}
