"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { submitGate } from "@/app/actions";
import { speak } from "@/components/SpeakButton";
import { SpeechRecorder } from "@/components/SpeechRecorder";
import type { GateForm, GateQuestion, UnitTask } from "@/content/roadmap";
import { SKILL_INFO } from "@/lib/cefr";
import { shuffle } from "@/lib/quiz";
import { gateKey } from "@/lib/roadmap";
import type { GateSection } from "@/lib/types";

const ORDER: GateSection[] = ["listening", "reading", "use", "writing", "speaking"];
/** The dialogue plays once, then may be replayed twice. Each dictation sentence gets the same three plays. */
const MAX_PLAYS = 3;

interface Props {
  form: GateForm;
  attemptId: string;
  date: string;
  rate: number;
}

interface Saved {
  idx: number;
  answers: Record<string, string>;
  writing: string;
  speaking: string;
  plays: number;
  dictPlays: Record<number, number>;
}

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

export function GateRunner({ form, attemptId, date, rate }: Props) {
  const router = useRouter();
  const storeKey = `gate:${attemptId}`;
  const [idx, setIdx] = useState(-1);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [writing, setWriting] = useState("");
  const [speaking, setSpeaking] = useState("");
  const [plays, setPlays] = useState(0);
  const [dictPlays, setDictPlays] = useState<Record<number, number>>({});
  const [playing, setPlaying] = useState(false);
  const [noAudio, setNoAudio] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const stopRef = useRef(false);

  // Answers are kept in this browser so an accidental refresh mid-test loses nothing.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storeKey);
      if (raw) {
        const s = JSON.parse(raw) as Saved;
        /* eslint-disable react-hooks/set-state-in-effect -- restoring browser-only saved state once on mount */
        setIdx(s.idx);
        setAnswers(s.answers ?? {});
        setWriting(s.writing ?? "");
        setSpeaking(s.speaking ?? "");
        setPlays(s.plays ?? 0);
        setDictPlays(s.dictPlays ?? {});
        /* eslint-enable react-hooks/set-state-in-effect */
      }
    } catch {}
    setLoaded(true);
    return () => {
      stopRef.current = true;
      window.speechSynthesis?.cancel();
    };
  }, [storeKey]);

  useEffect(() => {
    if (!loaded) return;
    const s: Saved = { idx, answers, writing, speaking, plays, dictPlays };
    try {
      localStorage.setItem(storeKey, JSON.stringify(s));
    } catch {}
  }, [loaded, storeKey, idx, answers, writing, speaking, plays, dictPlays]);

  const set = (key: string, v: string) => setAnswers((a) => ({ ...a, [key]: v }));

  const playDialogue = () => {
    if (playing) {
      stopRef.current = true;
      window.speechSynthesis?.cancel();
      setPlaying(false);
      return;
    }
    if (plays >= MAX_PLAYS) return;
    const lines = form.listening.dialogue.lines;
    stopRef.current = false;
    setPlays((n) => n + 1);
    setPlaying(true);
    const next = (k: number) => {
      if (stopRef.current || k >= lines.length) {
        setPlaying(false);
        return;
      }
      const ok = speak(lines[k].en, rate, () => setTimeout(() => next(k + 1), 600));
      if (!ok) {
        setNoAudio(true);
        setPlaying(false);
      }
    };
    next(0);
  };

  const playDict = (i: number, text: string) => {
    if ((dictPlays[i] ?? 0) >= MAX_PLAYS) return;
    if (!speak(text, rate)) return setNoAudio(true);
    setDictPlays((d) => ({ ...d, [i]: (d[i] ?? 0) + 1 }));
  };

  const keysOf = (s: GateSection): string[] =>
    s === "listening"
      ? [
          ...form.listening.questions.map((_, i) => gateKey(form.id, "listening", i)),
          ...form.listening.dictation.map((_, i) => gateKey(form.id, "dict", i)),
        ]
      : s === "reading"
        ? form.reading.questions.map((_, i) => gateKey(form.id, "reading", i))
        : s === "use"
          ? form.use.map((_, i) => gateKey(form.id, "use", i))
          : [];
  const missingIn = (s: GateSection) =>
    s === "writing" ? (words(writing) < 3 ? 1 : 0) : s === "speaking" ? (words(speaking) < 3 ? 1 : 0) : keysOf(s).filter((k) => !answers[k]?.trim()).length;

  const go = (i: number) => {
    stopRef.current = true;
    window.speechSynthesis?.cancel();
    setPlaying(false);
    setIdx(i);
    window.scrollTo({ top: 0 });
  };

  const submit = () => {
    const missing = ORDER.reduce((n, s) => n + missingIn(s), 0);
    if (missing && !window.confirm(`ยังมี ${missing} ข้อ/ส่วนที่ยังไม่ได้ตอบ ส่งเลยไหม`)) return;
    start(async () => {
      window.speechSynthesis?.cancel();
      let r: { id?: string; error?: string };
      try {
        r = await submitGate({ attemptId, formId: form.id, date, answers, writing, speaking });
      } catch {
        // The answers stay in this browser; submitting again with the same attempt id is safe.
        setError("ส่งไม่สำเร็จ (การเชื่อมต่อหรือเซิร์ฟเวอร์ขัดข้อง) คำตอบยังอยู่ครบ ลองกดส่งอีกครั้ง");
        return;
      }
      if (r.error || !r.id) {
        setError(r.error ?? "ส่งไม่สำเร็จ ลองใหม่อีกครั้ง");
        return;
      }
      try {
        localStorage.removeItem(storeKey);
      } catch {}
      router.push(`/roadmap/gate/${r.id}`);
    });
  };

  if (idx < 0) {
    return (
      <section className="card space-y-3">
        <h2 className="text-lg font-semibold">ก่อนเริ่ม</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          <li>ข้อสอบมี 5 ส่วน: ฟัง · อ่าน · ใช้ภาษา · เขียน · พูด ใช้เวลาประมาณ 50 นาที</li>
          <li>ไม่มีจับเวลา ทำช้า ๆ ได้ ย้อนกลับไปแก้ส่วนก่อนหน้าได้จนกว่าจะกดส่ง</li>
          <li>บทสนทนาในส่วนฟังเล่นได้ {MAX_PLAYS} รอบ (ครั้งแรก + ฟังซ้ำ 2 ครั้ง)</li>
          <li>ถ้าปิดหน้าไปกลางทาง คำตอบที่ทำไว้ยังอยู่ในเครื่องนี้</li>
          <li>ถ้ายังไม่ผ่าน ระบบจะจัดบทซ่อมเฉพาะจุดที่พลาดให้ 2 สัปดาห์ แล้วสอบใหม่ด้วยข้อสอบชุดใหม่</li>
        </ul>
        <button type="button" onClick={() => go(0)} className="btn-primary w-full">
          เริ่มสอบ
        </button>
      </section>
    );
  }

  const section = ORDER[idx];
  const missingHere = missingIn(section);

  return (
    <section className="space-y-4">
      <ol className="grid grid-cols-5 gap-1.5 text-center text-xs">
        {ORDER.map((s, i) => (
          <li key={s}>
            <button type="button" onClick={() => go(i)} className="w-full space-y-1">
              <span className={`block h-1.5 rounded-full ${i < idx ? "bg-good" : i === idx ? "bg-brand" : "bg-line"}`} />
              <span className={i === idx ? "font-semibold text-brand" : "text-muted"}>
                {SKILL_INFO[s].icon} {SKILL_INFO[s].th.replace("การ", "")}
              </span>
            </button>
          </li>
        ))}
      </ol>

      {noAudio && (
        <div className="rounded-xl bg-bad-soft p-3 text-sm text-bad">
          เบราว์เซอร์นี้เล่นเสียงไม่ได้ ใช้ Chrome หรือ Edge บนคอมพิวเตอร์หรือมือถือเพื่อทำส่วนการฟัง
        </div>
      )}

      {section === "listening" && (
        <>
          <div className="card flex flex-wrap items-center gap-3">
            <p className="flex-1 text-sm">
              อ่านคำถามด้านล่างก่อนได้ แล้วกดฟังบทสนทนา <b>{form.listening.dialogue.title}</b>
              <span className="block text-xs text-muted">ฟังได้อีก {MAX_PLAYS - plays} รอบ</span>
            </p>
            <button type="button" onClick={playDialogue} disabled={!playing && plays >= MAX_PLAYS} className="btn-primary">
              {playing ? "⏹ หยุด" : plays === 0 ? "▶ ฟังบทสนทนา" : "🔁 ฟังซ้ำ"}
            </button>
          </div>
          <Questions list={form.listening.questions} part="listening" form={form} seed={attemptId} answers={answers} onPick={set} />
          <div className="card space-y-3">
            <h3 className="font-semibold">ฟังแล้วพิมพ์ประโยคที่ได้ยิน</h3>
            {form.listening.dictation.map((d, i) => {
              const key = gateKey(form.id, "dict", i);
              const left = MAX_PLAYS - (dictPlays[i] ?? 0);
              return (
                <div key={key} className="space-y-1.5">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-semibold">{form.listening.questions.length + i + 1}.</span>
                    <button type="button" onClick={() => playDict(i, d.audio)} disabled={left <= 0} className="btn-ghost px-3 py-1 text-sm">
                      🔊 ฟัง
                    </button>
                    <span className="text-xs text-muted">อีก {left} รอบ</span>
                  </div>
                  <input
                    className="input"
                    value={answers[key] ?? ""}
                    onChange={(e) => set(key, e.target.value)}
                    placeholder="Type what you hear…"
                    autoComplete="off"
                    spellCheck={false}
                  />
                </div>
              );
            })}
          </div>
        </>
      )}

      {section === "reading" && (
        <>
          <div className="card space-y-2">
            <h3 className="text-sm font-semibold text-muted">อ่านข้อความนี้ แล้วตอบคำถาม</h3>
            <p className="leading-relaxed whitespace-pre-line">{form.reading.text}</p>
          </div>
          <Questions list={form.reading.questions} part="reading" form={form} seed={attemptId} answers={answers} onPick={set} />
        </>
      )}

      {section === "use" && (
        <Questions list={form.use} part="use" form={form} seed={attemptId} answers={answers} onPick={set} title="เลือกคำที่เติมแล้วถูกต้อง" />
      )}

      {section === "writing" && (
        <div className="card space-y-3">
          <TaskPrompt task={form.writing} />
          <textarea
            className="input min-h-44 leading-relaxed"
            value={writing}
            onChange={(e) => setWriting(e.target.value)}
            placeholder="Write your email here…"
          />
          <div className="text-right text-xs text-muted tabular-nums">{words(writing)} words</div>
        </div>
      )}

      {section === "speaking" && (
        <div className="card space-y-3">
          <TaskPrompt task={form.speaking} />
          <SpeechRecorder value={speaking} onChange={setSpeaking} />
        </div>
      )}

      {error && <div className="rounded-xl bg-bad-soft p-3 text-sm text-bad">{error}</div>}

      <div className="flex flex-wrap items-center gap-2">
        {idx > 0 && (
          <button type="button" onClick={() => go(idx - 1)} className="btn-ghost" disabled={pending}>
            ← ย้อนกลับ
          </button>
        )}
        <span className="flex-1 text-sm text-muted">{missingHere ? `ส่วนนี้ยังไม่ได้ตอบ ${missingHere} ข้อ` : "ส่วนนี้ตอบครบแล้ว ✓"}</span>
        {idx < ORDER.length - 1 ? (
          <button type="button" onClick={() => go(idx + 1)} className="btn-primary">
            ส่วนถัดไป →
          </button>
        ) : (
          <button type="button" onClick={submit} className="btn-primary" disabled={pending}>
            {pending ? "กำลังส่งและตรวจ… อาจใช้เวลาสักครู่" : "ส่งข้อสอบ"}
          </button>
        )}
      </div>
    </section>
  );
}

function TaskPrompt({ task }: { task: UnitTask }) {
  return (
    <div className="space-y-2">
      <p className="font-medium">{task.text}</p>
      <p className="text-sm text-muted">{task.th}</p>
      <ul className="space-y-0.5 text-sm">
        {task.checklist.map((c) => (
          <li key={c}>☐ {c}</li>
        ))}
      </ul>
    </div>
  );
}

function Questions({
  list,
  part,
  form,
  seed,
  answers,
  onPick,
  title,
}: {
  list: GateQuestion[];
  part: "listening" | "reading" | "use";
  form: GateForm;
  seed: string;
  answers: Record<string, string>;
  onPick: (key: string, v: string) => void;
  title?: string;
}) {
  return (
    <div className="card space-y-4">
      {title && <h3 className="font-semibold">{title}</h3>}
      {list.map((q, i) => {
        const key = gateKey(form.id, part, i);
        const options = shuffle([...q.options], `${seed}:${key}`);
        return (
          <fieldset key={key} className="space-y-2">
            <legend className="text-sm font-medium">
              {i + 1}. {q.q}
            </legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {options.map((o) => {
                const on = answers[key] === o;
                return (
                  <button
                    key={o}
                    type="button"
                    onClick={() => onPick(key, o)}
                    aria-pressed={on}
                    className={`rounded-xl border px-3 py-2 text-left text-sm ${on ? "border-brand bg-brand-soft font-semibold" : "border-line bg-white hover:bg-paper"}`}
                  >
                    {o}
                  </button>
                );
              })}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
