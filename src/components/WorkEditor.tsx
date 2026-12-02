"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { submitWork } from "@/app/actions";
import { SpeechRecorder } from "./SpeechRecorder";

const SELF_CHECK = {
  writing: [
    "ตอบโจทย์ครบทุกประเด็น",
    "มีย่อหน้า: เปิด – เนื้อหา – สรุป",
    "ใช้คำเชื่อม (however, therefore, for example…)",
    "ใช้ tense ถูกต้องและสม่ำเสมอ",
    "ใช้คำศัพท์ใหม่ที่เรียนสัปดาห์นี้อย่างน้อย 2 คำ",
    "อ่านทวนและแก้ผิดก่อนส่ง",
  ],
  speaking: [
    "พูดต่อเนื่องได้เกิน 1 นาที",
    "ไม่ต้องหยุดคิดนาน",
    "ยกตัวอย่างหรือให้เหตุผลประกอบ",
    "ใช้คำเชื่อม (first, also, but, so…)",
    "ลองใช้คำศัพท์ใหม่ที่เรียน",
  ],
};

export function WorkEditor(props: {
  kind: "writing" | "speaking";
  promptId: string;
  date: string;
  taskId: string;
  aiEnabled: boolean;
  wordsHint?: string;
  /** Replaces the generic self-check list, e.g. with a unit task's checklist. */
  checklist?: string[];
}) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [checks, setChecks] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const list = props.checklist ?? SELF_CHECK[props.kind];

  const submit = () =>
    start(async () => {
      setError(null);
      const res = await submitWork({
        kind: props.kind,
        promptId: props.promptId,
        text,
        date: props.date,
        taskId: props.taskId,
        selfRating: Math.round((checks.length / list.length) * 5),
      });
      if (!res.id) {
        setError(res.error ?? "Something went wrong");
        return;
      }
      router.push(`/work/${res.id}${res.error ? "?warn=1" : ""}`);
    });

  return (
    <div className="space-y-4">
      <div className="card space-y-3">
        {props.kind === "writing" ? (
          <>
            <textarea
              className="input min-h-72 leading-relaxed"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Start writing here…"
              spellCheck={false}
            />
            <div className="flex justify-between text-xs text-muted">
              <span>{props.wordsHint}</span>
              <span className="tabular-nums">{words} words</span>
            </div>
          </>
        ) : (
          <SpeechRecorder value={text} onChange={setText} />
        )}
      </div>

      <div className="card space-y-2">
        <p className="text-sm font-semibold">เช็กลิสต์ก่อนส่ง</p>
        {list.map((c, i) => (
          <label key={c} className="flex cursor-pointer items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={checks.includes(i)}
              onChange={(e) => setChecks(e.target.checked ? [...checks, i] : checks.filter((x) => x !== i))}
            />
            {c}
          </label>
        ))}
      </div>

      {error && <div className="rounded-xl bg-bad-soft p-3 text-sm text-bad">{error}</div>}
      <button className="btn-primary w-full py-3" onClick={submit} disabled={pending || words < 5}>
        {pending
          ? props.aiEnabled
            ? "AI examiner กำลังตรวจ… (~30 วินาที)"
            : "กำลังบันทึก…"
          : props.aiEnabled
            ? "ส่งให้ AI ตรวจ (CEFR + IELTS)"
            : "บันทึกงาน"}
      </button>
    </div>
  );
}
