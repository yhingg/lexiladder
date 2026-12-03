"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { submitRetry } from "@/app/actions";
import { SpeechRecorder } from "@/components/SpeechRecorder";

export function RetryEditor({ src, date, aiEnabled }: { src: string; date: string; aiEnabled: boolean }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const words = text.trim().split(/\s+/).filter(Boolean).length;

  const submit = () =>
    start(async () => {
      setError(null);
      try {
        const res = await submitRetry({ src, text, date });
        if (!res.id) {
          setError(res.error ?? "Something went wrong");
          return;
        }
        router.push(`/work/${res.id}${res.error ? "?warn=1" : ""}`);
      } catch {
        setError("ส่งไม่สำเร็จ (การเชื่อมต่อหรือเซิร์ฟเวอร์ขัดข้อง) สิ่งที่พูดยังอยู่ ลองกดส่งอีกครั้ง");
      }
    });

  return (
    <div className="space-y-4">
      <div className="card">
        <SpeechRecorder value={text} onChange={setText} />
      </div>
      {error && <div className="rounded-xl bg-bad-soft p-3 text-sm text-bad">{error}</div>}
      <button className="btn-primary w-full py-3" onClick={submit} disabled={pending || words < 5}>
        {pending
          ? aiEnabled
            ? "AI กำลังตรวจและเทียบกับครั้งแรก… (~30 วินาที)"
            : "กำลังบันทึก…"
          : aiEnabled
            ? "ส่งให้ AI ตรวจ (ฝึกซ้ำ ไม่นับคะแนน)"
            : "บันทึกการฝึก"}
      </button>
    </div>
  );
}
