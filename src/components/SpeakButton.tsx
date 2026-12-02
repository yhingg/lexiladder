"use client";

export function speak(text: string, rate = 0.95, onEnd?: () => void) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-GB";
  u.rate = rate;
  const voices = window.speechSynthesis.getVoices();
  const preferred =
    voices.find((v) => /en-GB/i.test(v.lang) && /natural|neural|google|online/i.test(v.name)) ??
    voices.find((v) => /en-(GB|US)/i.test(v.lang) && /natural|neural|google|online/i.test(v.name)) ??
    voices.find((v) => /^en/i.test(v.lang));
  if (preferred) u.voice = preferred;
  if (onEnd) u.onend = onEnd;
  window.speechSynthesis.speak(u);
  return true;
}

export function SpeakButton({ text, rate, label }: { text: string; rate?: number; label?: string }) {
  return (
    <button
      type="button"
      onClick={() => speak(text, rate)}
      className="inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-sm text-brand hover:bg-brand-soft"
      title="Listen"
    >
      🔊{label && <span>{label}</span>}
    </button>
  );
}
