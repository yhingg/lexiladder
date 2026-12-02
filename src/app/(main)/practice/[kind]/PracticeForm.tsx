"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { submitPractice } from "@/app/actions";

const LABELS = ["", "เข้าใจน้อยมาก", "เข้าใจบางส่วน", "เข้าใจครึ่งหนึ่ง", "เข้าใจเกือบทั้งหมด", "เข้าใจทั้งหมด"];

export function PracticeForm({ kind, date, taskId }: { kind: "reading" | "listening"; date: string; taskId: string }) {
  const router = useRouter();
  const [source, setSource] = useState("");
  const [summary, setSummary] = useState("");
  const [understanding, setUnderstanding] = useState(3);
  const [minutes, setMinutes] = useState(15);
  const [words, setWords] = useState([
    { word: "", th: "", example: "" },
    { word: "", th: "", example: "" },
    { word: "", th: "", example: "" },
  ]);
  const [pending, start] = useTransition();

  const save = () =>
    start(async () => {
      await submitPractice({ kind, date, taskId, source, summary, understanding, minutes, words });
      router.push("/");
    });

  return (
    <section className="card space-y-4">
      <h2 className="text-lg font-semibold">บันทึกการฝึก</h2>
      <div>
        <label className="label">ชื่อเรื่อง / ลิงก์</label>
        <input className="input" value={source} onChange={(e) => setSource(e.target.value)} placeholder="e.g. 6 Minute English – Why do we procrastinate?" />
      </div>
      <div>
        <label className="label">สรุปเป็นภาษาอังกฤษ 2–3 ประโยค</label>
        <textarea className="input min-h-28" value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="The article/audio is about…" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">เข้าใจแค่ไหน: {LABELS[understanding]}</label>
          <input type="range" min={1} max={5} value={understanding} onChange={(e) => setUnderstanding(Number(e.target.value))} className="w-full accent-[#4338ca]" />
        </div>
        <div>
          <label className="label">ใช้เวลา (นาที)</label>
          <input type="number" className="input" min={1} max={180} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} />
        </div>
      </div>
      <div>
        <label className="label">คำใหม่ 3 คำ (จะถูกเพิ่มเข้าคลังทบทวน)</label>
        <div className="space-y-2">
          {words.map((w, i) => (
            <div key={i} className="grid grid-cols-2 gap-2">
              <input
                className="input"
                placeholder={`word ${i + 1}`}
                value={w.word}
                onChange={(e) => setWords(words.map((x, j) => (j === i ? { ...x, word: e.target.value } : x)))}
              />
              <input
                className="input"
                placeholder="ความหมาย"
                value={w.th}
                onChange={(e) => setWords(words.map((x, j) => (j === i ? { ...x, th: e.target.value } : x)))}
              />
            </div>
          ))}
        </div>
      </div>
      <button className="btn-primary w-full" onClick={save} disabled={pending || summary.trim().length < 10}>
        {pending ? "กำลังบันทึก…" : "บันทึกและทำเครื่องหมายว่าเสร็จ"}
      </button>
    </section>
  );
}
