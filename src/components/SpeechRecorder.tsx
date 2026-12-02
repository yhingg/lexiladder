"use client";

import { useEffect, useRef, useState } from "react";

// Minimal typing for the Web Speech API (Chrome/Edge expose it as webkitSpeechRecognition).
interface RecognitionResultList {
  length: number;
  [i: number]: { isFinal: boolean; 0: { transcript: string } };
}
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { resultIndex: number; results: RecognitionResultList }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  start(): void;
  stop(): void;
}

export function getRecognition(): Recognition | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  return Ctor ? new Ctor() : null;
}

export function SpeechRecorder({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [supported, setSupported] = useState(true);
  const [recording, setRecording] = useState(false);
  const [interim, setInterim] = useState("");
  const [seconds, setSeconds] = useState(0);
  const recRef = useRef<Recognition | null>(null);
  const baseRef = useRef("");
  const wantRef = useRef(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- feature detection runs only in the browser
    setSupported(!!getRecognition());
  }, []);

  useEffect(() => {
    if (!recording) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [recording]);

  const start = () => {
    const rec = getRecognition();
    if (!rec) return;
    rec.lang = "en-US";
    rec.continuous = true;
    rec.interimResults = true;
    baseRef.current = value ? `${value.trim()} ` : "";
    rec.onresult = (e) => {
      let finalText = "";
      let interimText = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript + " ";
        else interimText += r[0].transcript;
      }
      if (finalText) {
        baseRef.current += finalText;
        onChange(baseRef.current.trim());
      }
      setInterim(interimText);
    };
    // Chrome stops after silence; restart while the user still wants to record.
    rec.onend = () => {
      if (wantRef.current) {
        try {
          rec.start();
          return;
        } catch {}
      }
      setRecording(false);
      setInterim("");
    };
    rec.onerror = (e) => {
      if (e.error === "not-allowed") {
        wantRef.current = false;
        alert("กรุณาอนุญาตให้ใช้ไมโครโฟน");
      }
    };
    recRef.current = rec;
    wantRef.current = true;
    setSeconds(0);
    setRecording(true);
    rec.start();
  };

  const stop = () => {
    wantRef.current = false;
    recRef.current?.stop();
  };

  const words = value.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="space-y-3">
      {supported ? (
        <div className="flex flex-wrap items-center gap-3">
          {recording ? (
            <button type="button" className="btn bg-bad text-white" onClick={stop}>
              ■ หยุดอัด
            </button>
          ) : (
            <button type="button" className="btn-accent" onClick={start}>
              🎙️ {value ? "อัดต่อ" : "เริ่มพูด"}
            </button>
          )}
          {recording && (
            <span className="flex items-center gap-2 text-sm text-bad">
              <span className="size-2 animate-pulse rounded-full bg-bad" />
              {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
            </span>
          )}
          <span className="text-xs text-muted">ระบบแปลงเสียงเป็นข้อความ (Chrome/Edge) แก้ไขข้อความที่ถอดผิดได้ แต่อย่าแต่งเพิ่ม</span>
        </div>
      ) : (
        <p className="rounded-xl bg-accent-soft p-3 text-sm">
          เบราว์เซอร์นี้ไม่รองรับการแปลงเสียง ให้พูดออกเสียงจริง แล้วพิมพ์สิ่งที่พูดลงในช่องด้านล่าง
        </p>
      )}
      <textarea
        className="input min-h-36 leading-relaxed"
        value={recording && interim ? `${value} ${interim}` : value}
        onChange={(e) => onChange(e.target.value)}
        readOnly={recording}
        placeholder="Your spoken answer will appear here…"
      />
      <div className="text-right text-xs text-muted tabular-nums">{words} words</div>
    </div>
  );
}
