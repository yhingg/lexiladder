"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { submitTest } from "@/app/actions";
import { LevelBadge } from "@/components/Level";
import { speak } from "@/components/SpeakButton";
import { SpeechRecorder } from "@/components/SpeechRecorder";
import type { Level } from "@/lib/cefr";
import type { ClientPassage, ClientTest } from "@/lib/placement";
import type { ClientQuestion } from "@/lib/quiz";

type Step = "intro" | "use" | "reading" | "listening" | "writing" | "speaking";
const STEPS: { id: Step; label: string }[] = [
  { id: "use", label: "Grammar & Vocab" },
  { id: "reading", label: "Reading" },
  { id: "listening", label: "Listening" },
  { id: "writing", label: "Writing" },
  { id: "speaking", label: "Speaking" },
];

interface Saved {
  step: Step;
  answers: Record<string, string>;
  writing: string;
  writingSelf: Level | null;
  transcript: string;
  checked: number[];
  plays: Record<string, number>;
}

export function TestRunner(props: {
  mode: "placement" | "reassess";
  test: ClientTest;
  aiEnabled: boolean;
  writingPrompt: { text: string; th: string; words: string };
  speakingPrompt: { text: string; th: string };
  canDo: { level: Level; text: string }[];
  writingSelf: { level: Level; text: string }[];
}) {
  const { test } = props;
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const storageKey = `ll-test-${test.seed}`;

  const [state, setState] = useState<Saved>({
    step: "intro",
    answers: {},
    writing: "",
    writingSelf: null,
    transcript: "",
    checked: [],
    plays: {},
  });
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  // Keep the same test form across refreshes, and restore saved answers.
  useEffect(() => {
    if (params.get("s") !== test.seed) {
      const q = new URLSearchParams(params);
      q.set("s", test.seed);
      router.replace(`${pathname}?${q}`, { scroll: false });
    }
    const raw = localStorage.getItem(storageKey);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from localStorage
    if (raw) setState(JSON.parse(raw));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (state.step !== "intro") localStorage.setItem(storageKey, JSON.stringify(state));
  }, [state, storageKey]);

  const set = (patch: Partial<Saved>) => setState((s) => ({ ...s, ...patch }));
  const answer = (key: string, v: string) => setState((s) => ({ ...s, answers: { ...s.answers, [key]: v } }));
  const go = (step: Step) => {
    set({ step });
    window.scrollTo({ top: 0 });
  };

  const sections = useMemo(
    () => ({
      use: test.use.map((q) => q.key),
      reading: test.reading.flatMap((p) => p.questions.map((q) => q.key)),
      listening: test.listening.flatMap((p) => p.questions.map((q) => q.key)),
    }),
    [test],
  );

  const words = state.writing.trim().split(/\s+/).filter(Boolean).length;

  const finish = () =>
    start(async () => {
      setError(null);
      const res = await submitTest({
        mode: props.mode,
        useKeys: sections.use,
        readingKeys: sections.reading,
        listeningKeys: sections.listening,
        passageIds: [...test.reading, ...test.listening].map((p) => p.id),
        answers: state.answers,
        writingText: state.writing,
        writingSelf: state.writingSelf,
        speakingTranscript: state.transcript,
        speakingChecked: state.checked.map((i) => props.canDo[i].level),
      });
      if (res.error || !res.id) {
        setError(res.error ?? "Something went wrong");
        return;
      }
      localStorage.removeItem(storageKey);
      router.push(`/test/result/${res.id}`);
    });

  if (state.step === "intro") {
    return (
      <div className="mx-auto max-w-2xl space-y-5 py-4">
        <div className="eyebrow">{props.mode === "reassess" ? "Monthly reassessment" : "Placement test"}</div>
        <h1 className="text-3xl font-bold tracking-tight">
          {props.mode === "reassess" ? "สอบวัดระดับประจำรอบ" : "แบบทดสอบวัดระดับ CEFR"}
        </h1>
        <ul className="list-disc space-y-1.5 pl-5 text-sm">
          <li>ข้อสอบเรียงจาก A1 ไปจนถึง C2 ช่วงท้ายจะยากขึ้นเรื่อย ๆ ซึ่งเป็นเรื่องปกติ</li>
          <li>ถ้าไม่รู้คำตอบ ให้เลือก “I don&apos;t know” อย่าเดา</li>
          <li>ส่วน Listening เปิดเสียงได้ไม่เกิน 2 ครั้งต่อคลิป (เหมือนสอบจริง)</li>
          <li>ระบบบันทึกคำตอบไว้อัตโนมัติ ถ้าเผลอปิดหน้าก็กลับมาทำต่อได้</li>
          {!props.aiEnabled && (
            <li className="text-accent">ยังไม่ได้ตั้งค่า AI ส่วน Writing/Speaking จะใช้การประเมินตนเองแทน</li>
          )}
        </ul>
        <button className="btn-primary w-full py-3" onClick={() => go("use")}>
          เริ่มทำข้อสอบ
        </button>
      </div>
    );
  }

  const stepIndex = STEPS.findIndex((s) => s.id === state.step);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <ol className="flex gap-1.5">
        {STEPS.map((s, i) => (
          <li key={s.id} className="flex-1">
            <div className={`h-1.5 rounded-full ${i <= stepIndex ? "bg-brand" : "bg-line"}`} />
            <div className={`mt-1 text-[11px] font-medium ${i === stepIndex ? "text-brand" : "text-muted"}`}>{s.label}</div>
          </li>
        ))}
      </ol>

      {state.step === "use" && (
        <Section title="Grammar & Vocabulary" th="เลือกคำตอบที่ถูกต้องที่สุด">
          {test.use.map((q, i) => (
            <QuestionCard key={q.key} n={i + 1} q={q} value={state.answers[q.key]} onChange={answer} level={q.level} />
          ))}
          <NextBar
            answered={sections.use.filter((k) => state.answers[k]).length}
            total={sections.use.length}
            onNext={() => go("reading")}
          />
        </Section>
      )}

      {state.step === "reading" && (
        <Section title="Reading" th="อ่านแต่ละบทแล้วตอบคำถาม">
          {test.reading.map((p) => (
            <PassageCard key={p.id} p={p} answers={state.answers} onChange={answer} />
          ))}
          <NextBar
            answered={sections.reading.filter((k) => state.answers[k]).length}
            total={sections.reading.length}
            onBack={() => go("use")}
            onNext={() => go("listening")}
          />
        </Section>
      )}

      {state.step === "listening" && (
        <Section title="Listening" th="กดฟัง (ไม่เกิน 2 ครั้ง) แล้วตอบคำถาม ใช้เสียงอ่านของเบราว์เซอร์">
          {test.listening.map((p) => (
            <PassageCard
              key={p.id}
              p={p}
              answers={state.answers}
              onChange={answer}
              listening
              plays={state.plays[p.id] ?? 0}
              onPlay={() => setState((s) => ({ ...s, plays: { ...s.plays, [p.id]: (s.plays[p.id] ?? 0) + 1 } }))}
            />
          ))}
          <NextBar
            answered={sections.listening.filter((k) => state.answers[k]).length}
            total={sections.listening.length}
            onBack={() => go("reading")}
            onNext={() => go("writing")}
          />
        </Section>
      )}

      {state.step === "writing" && (
        <Section title="Writing" th={props.writingPrompt.th}>
          <div className="card space-y-3">
            <p className="font-medium">{props.writingPrompt.text}</p>
            <p className="text-xs text-muted">{props.writingPrompt.words} · ห้ามใช้เครื่องมือแปลหรือ AI ช่วยเขียน</p>
            <textarea
              className="input min-h-64 leading-relaxed"
              value={state.writing}
              onChange={(e) => set({ writing: e.target.value })}
              placeholder="Start writing here…"
              spellCheck={false}
            />
            <div className="text-right text-xs text-muted tabular-nums">{words} words</div>
          </div>
          {!props.aiEnabled && (
            <div className="card space-y-2">
              <p className="text-sm font-semibold">ข้อไหนตรงกับงานเขียนของคุณมากที่สุด?</p>
              {props.writingSelf.map((d) => (
                <label key={d.level} className="flex cursor-pointer items-start gap-3 rounded-xl p-2 hover:bg-paper">
                  <input
                    type="radio"
                    name="wself"
                    checked={state.writingSelf === d.level}
                    onChange={() => set({ writingSelf: d.level })}
                    className="mt-1"
                  />
                  <LevelBadge level={d.level} size="sm" />
                  <span className="text-sm">{d.text}</span>
                </label>
              ))}
            </div>
          )}
          <NextBar
            answered={words >= 20 ? 1 : 0}
            total={1}
            onBack={() => go("listening")}
            onNext={() => go("speaking")}
            hint={words < 20 ? "เขียนอย่างน้อย 20 คำ (ถ้าเขียนไม่ได้ กดถัดไปได้เลย)" : undefined}
          />
        </Section>
      )}

      {state.step === "speaking" && (
        <Section title="Speaking" th={props.speakingPrompt.th}>
          <div className="card space-y-3">
            <p className="font-medium">{props.speakingPrompt.text}</p>
            <SpeechRecorder value={state.transcript} onChange={(t) => set({ transcript: t })} />
          </div>
          <div className="card space-y-2">
            <p className="text-sm font-semibold">ประเมินตนเอง: ติ๊กทุกข้อที่คุณทำได้จริงตอนนี้</p>
            {props.canDo.map((c, i) => (
              <label key={i} className="flex cursor-pointer items-start gap-3 rounded-xl p-2 hover:bg-paper">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={state.checked.includes(i)}
                  onChange={(e) =>
                    set({ checked: e.target.checked ? [...state.checked, i] : state.checked.filter((x) => x !== i) })
                  }
                />
                <LevelBadge level={c.level} size="sm" />
                <span className="text-sm">{c.text}</span>
              </label>
            ))}
          </div>
          {error && <div className="rounded-xl bg-bad-soft p-3 text-sm text-bad">{error}</div>}
          <div className="flex justify-between gap-3">
            <button className="btn-ghost" onClick={() => go("writing")} disabled={pending}>
              ← ย้อนกลับ
            </button>
            <button className="btn-primary" onClick={finish} disabled={pending}>
              {pending ? (props.aiEnabled ? "AI กำลังตรวจ… (~30–60 วินาที)" : "กำลังคิดคะแนน…") : "ส่งข้อสอบและดูผล"}
            </button>
          </div>
        </Section>
      )}
    </div>
  );
}

function Section({ title, th, children }: { title: string; th: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
        <p className="text-sm text-muted">{th}</p>
      </div>
      {children}
    </section>
  );
}

function QuestionCard({
  n,
  q,
  value,
  onChange,
  level,
}: {
  n: number;
  q: ClientQuestion;
  value?: string;
  onChange: (key: string, v: string) => void;
  level?: Level;
}) {
  return (
    <div className="card">
      <div className="mb-3 flex items-start gap-2 font-medium">
        <span className="text-muted tabular-nums">{n}.</span>
        <span className="flex-1">{q.q}</span>
        {level && <span className="text-[10px] text-muted/60">{level}</span>}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {q.options.map((o) => (
          <button
            key={o}
            type="button"
            onClick={() => onChange(q.key, o)}
            className={`rounded-xl border px-3 py-2 text-left text-sm transition ${
              value === o ? "border-brand bg-brand-soft font-medium" : "border-line hover:border-brand/40"
            } ${o.startsWith("I don't know") ? "text-muted" : ""}`}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

function PassageCard({
  p,
  answers,
  onChange,
  listening,
  plays = 0,
  onPlay,
}: {
  p: ClientPassage;
  answers: Record<string, string>;
  onChange: (key: string, v: string) => void;
  listening?: boolean;
  plays?: number;
  onPlay?: () => void;
}) {
  const [speaking, setSpeaking] = useState(false);
  const canPlay = plays < 2 && !speaking;
  return (
    <div className="card space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">{p.title}</h3>
        <span className="text-[10px] text-muted/60">{p.level}</span>
      </div>
      {listening ? (
        <div className="flex items-center gap-3 rounded-xl bg-paper p-3">
          <button
            type="button"
            className="btn-primary"
            disabled={!canPlay}
            onClick={() => {
              const ok = speak(p.text, p.rate, () => setSpeaking(false));
              if (!ok) {
                alert("เบราว์เซอร์นี้ไม่รองรับเสียงอ่าน ลองใช้ Chrome หรือ Edge");
                return;
              }
              setSpeaking(true);
              onPlay?.();
            }}
          >
            {speaking ? "▶ กำลังเล่น…" : plays === 0 ? "▶ ฟัง" : "▶ ฟังอีกครั้ง"}
          </button>
          <span className="text-xs text-muted">เหลือ {2 - plays} ครั้ง</span>
        </div>
      ) : (
        <p className="rounded-xl bg-paper p-4 text-[15px] leading-relaxed whitespace-pre-line">{p.text}</p>
      )}
      {p.questions.map((q, i) => (
        <div key={q.key}>
          <div className="mb-2 text-sm font-medium">
            {i + 1}. {q.q}
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {q.options.map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => onChange(q.key, o)}
                className={`rounded-xl border px-3 py-2 text-left text-sm transition ${
                  answers[q.key] === o ? "border-brand bg-brand-soft font-medium" : "border-line hover:border-brand/40"
                } ${o.startsWith("I don't know") ? "text-muted" : ""}`}
              >
                {o}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function NextBar({
  answered,
  total,
  onNext,
  onBack,
  hint,
}: {
  answered: number;
  total: number;
  onNext: () => void;
  onBack?: () => void;
  hint?: string;
}) {
  return (
    <div className="sticky bottom-4 flex items-center justify-between gap-3 rounded-2xl border border-line bg-white/95 p-3 shadow-lg backdrop-blur">
      <span className="text-sm text-muted">{hint ?? `ตอบแล้ว ${answered}/${total}`}</span>
      <div className="flex gap-2">
        {onBack && (
          <button className="btn-ghost" onClick={onBack}>
            ←
          </button>
        )}
        <button className="btn-primary" onClick={onNext}>
          ถัดไป →
        </button>
      </div>
    </div>
  );
}
