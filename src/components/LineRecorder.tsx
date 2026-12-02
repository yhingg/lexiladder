"use client";

import { useEffect, useRef, useState } from "react";
import { getRecognition } from "./SpeechRecorder";

/**
 * One sentence of speech or typing. The 🎙️ button appears only where the browser can
 * transcribe (Chrome/Edge); the text box always works, so Firefox and iOS Safari can type.
 */
export function LineRecorder({
  value,
  onChange,
  onEnter,
  placeholder = "พูดหรือพิมพ์ประโยคเต็ม…",
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  onEnter?: () => void;
  placeholder?: string;
  disabled?: boolean;
}) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const recRef = useRef<ReturnType<typeof getRecognition>>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- feature detection runs only in the browser
    setSupported(!!getRecognition());
    return () => recRef.current?.stop();
  }, []);

  const listen = () => {
    const rec = getRecognition();
    if (!rec) return;
    rec.lang = "en-US";
    rec.continuous = false;
    rec.interimResults = false;
    rec.onresult = (e) => {
      let text = "";
      for (let i = 0; i < e.results.length; i++) text += e.results[i][0].transcript;
      onChange(text.trim());
    };
    rec.onend = () => setListening(false);
    rec.onerror = (e) => {
      setListening(false);
      if (e.error === "not-allowed") setSupported(false);
    };
    recRef.current = rec;
    setListening(true);
    rec.start();
  };

  return (
    <div className="flex gap-2">
      {supported && (
        <button
          type="button"
          onClick={listening ? () => recRef.current?.stop() : listen}
          disabled={disabled}
          className={`btn size-11 shrink-0 p-0 text-lg ${listening ? "bg-bad text-white" : "btn-accent"}`}
          title={listening ? "หยุด" : "พูด"}
        >
          {listening ? "■" : "🎙️"}
        </button>
      )}
      <input
        className="input flex-1"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && onEnter) onEnter();
        }}
        placeholder={listening ? "กำลังฟัง…" : placeholder}
        disabled={disabled}
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
      />
    </div>
  );
}
