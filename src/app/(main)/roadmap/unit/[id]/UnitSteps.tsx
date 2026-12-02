"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { completeUnitStep, reportItem, submitFrameDrill, submitUnitQuiz } from "@/app/actions";
import { LineRecorder } from "@/components/LineRecorder";
import { SpeakButton, speak } from "@/components/SpeakButton";
import { WorkEditor } from "@/components/WorkEditor";
import { unitPromptId, type Unit } from "@/content/roadmap";
import { compareDictation } from "@/lib/ladder";
import { newSeed, shuffle } from "@/lib/quiz";
import { canFinishListen, shadowMatch, STEP_PASS, unitQuizKey, type FrameDrillItem } from "@/lib/roadmap";
import type { UnitStep } from "@/lib/types";

interface Props {
  unit: Unit;
  step: UnitStep;
  date: string;
  taskId: string;
  rate: number;
  seed: string;
  drill: FrameDrillItem[];
  stepDone: boolean;
  aiEnabled: boolean;
  nextUnit: { id: string; n: number; title: string } | null;
}

const pct = (x: number) => `${Math.round(x * 100)}%`;

function useNav(p: Props) {
  const router = useRouter();
  const t = p.taskId !== "unit" ? `&t=${p.taskId}` : "";
  return (step: UnitStep, extra = "") => router.push(`/roadmap/unit/${p.unit.id}?step=${step}&d=${p.date}${t}${extra}`);
}

export function UnitSteps(props: Props) {
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  switch (props.step) {
    case "listen":
      return <ListenStep {...props} />;
    case "shadow":
      return <ShadowStep {...props} />;
    case "frames":
      return <FramesStep {...props} />;
    case "use":
      return <UseStep {...props} />;
    case "quiz":
      return <QuizStep {...props} />;
  }
}

function ErrorNote({ error }: { error: string }) {
  return error ? <div className="rounded-xl bg-bad-soft p-3 text-sm text-bad">{error}</div> : null;
}

// ───────────── 1. Listen ─────────────

function ListenStep(p: Props) {
  const go = useNav(p);
  const slow = Math.max(0.5, Math.round(p.rate * 0.7 * 100) / 100);
  const lines = p.unit.dialogues.flatMap((d, di) => d.lines.map((l, li) => ({ ...l, key: `${di}.${li}` })));
  const [played, setPlayed] = useState<Record<string, boolean>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [showAll, setShowAll] = useState(false);
  const [playingAll, setPlayingAll] = useState(false);
  const stopRef = useRef(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const heard = lines.filter((l) => played[l.key]).length;
  const canFinish = canFinishListen({ heard, total: lines.length, stepDone: p.stepDone, taskId: p.taskId });

  const play = (key: string, text: string, s = false) => {
    speak(text, s ? slow : p.rate);
    setPlayed((x) => ({ ...x, [key]: true }));
  };

  const playAll = () => {
    if (playingAll) {
      stopRef.current = true;
      window.speechSynthesis?.cancel();
      setPlayingAll(false);
      return;
    }
    stopRef.current = false;
    setPlayingAll(true);
    const next = (k: number) => {
      if (stopRef.current || k >= lines.length) {
        setPlayingAll(false);
        return;
      }
      setPlayed((x) => ({ ...x, [lines[k].key]: true }));
      speak(lines[k].en, p.rate, () => setTimeout(() => next(k + 1), 600));
    };
    next(0);
  };

  const done = () =>
    start(async () => {
      stopRef.current = true;
      window.speechSynthesis?.cancel();
      const r = await completeUnitStep({ unitId: p.unit.id, step: "listen", date: p.date, taskId: p.taskId });
      if (r.error) setError(r.error);
      else go("shadow");
    });

  return (
    <section className="space-y-3">
      <div className="card flex flex-wrap items-center gap-3">
        <p className="flex-1 text-sm">
          ฟังบทสนทนาให้คุ้นหูก่อน <b>ลองเดาความหมายจากเสียง</b> แล้วค่อยกดดูข้อความ ฟังซ้ำได้ไม่จำกัด
        </p>
        <button type="button" onClick={playAll} className="btn-ghost">
          {playingAll ? "⏹ หยุด" : "▶ ฟังทั้งหมด"}
        </button>
        <label className="flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} />
          แสดงข้อความ
        </label>
      </div>
      {p.unit.dialogues.map((d, di) => (
        <div key={di} className="space-y-2">
          <h2 className="text-sm font-semibold text-muted">
            {d.title} · {d.th}
          </h2>
          <ul className="space-y-2">
            {d.lines.map((l, li) => {
              const key = `${di}.${li}`;
              const open = showAll || revealed[key];
              return (
                <li key={key} className={`card flex items-center gap-3 p-3 ${played[key] ? "" : "border-brand/40"}`}>
                  <button type="button" onClick={() => play(key, l.en)} className="btn-primary size-11 shrink-0 p-0 text-lg" title="ฟัง">
                    🔊
                  </button>
                  <button type="button" onClick={() => play(key, l.en, true)} className="btn-ghost size-11 shrink-0 p-0 text-lg" title="ฟังช้า">
                    🐢
                  </button>
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-paper text-xs font-bold">{l.who}</span>
                  <div className="min-w-0 flex-1">
                    {open ? (
                      <>
                        <div className="font-medium">{l.en}</div>
                        <div className="text-sm text-muted">{l.th}</div>
                      </>
                    ) : (
                      <button type="button" onClick={() => setRevealed({ ...revealed, [key]: true })} className="text-sm text-brand hover:underline">
                        ดูข้อความ
                      </button>
                    )}
                  </div>
                  {played[key] && <span className="text-good">✓</span>}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <ErrorNote error={error} />
      <button type="button" onClick={done} disabled={pending || !canFinish} className="btn-primary w-full py-3 text-base">
        {canFinish ? "ฟังครบแล้ว → ไปพูดตาม" : `ฟังให้ครบทุกประโยคก่อน (${heard}/${lines.length})`}
      </button>
    </section>
  );
}

// ───────────── 2. Shadow ─────────────

function ShadowStep(p: Props) {
  const go = useNav(p);
  const slow = Math.max(0.5, Math.round(p.rate * 0.7 * 100) / 100);
  const lines = p.unit.dialogues.flatMap((d) => d.lines);
  const [i, setI] = useState(0);
  const [said, setSaid] = useState("");
  const [checked, setChecked] = useState(false);
  const [matches, setMatches] = useState(0);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const line = lines[i];

  useEffect(() => {
    speak(line.en, p.rate);
  }, [line.en, p.rate]);

  const result = checked ? compareDictation(line.en, said) : null;
  const ok = checked && shadowMatch(line.en, said);

  const check = () => {
    setChecked(true);
    if (shadowMatch(line.en, said)) setMatches((m) => m + 1);
  };

  const next = () => {
    if (i + 1 < lines.length) {
      setI(i + 1);
      setSaid("");
      setChecked(false);
      return;
    }
    start(async () => {
      const r = await completeUnitStep({ unitId: p.unit.id, step: "shadow", date: p.date, taskId: p.taskId });
      if (r.error) setError(r.error);
      else go("frames");
    });
  };

  return (
    <section className="card space-y-4">
      <div className="flex items-center justify-between text-sm text-muted">
        <span>
          ประโยค {i + 1}/{lines.length}
        </span>
        <span>พูดตามทันทีหลังฟัง · ตรงแล้ว {matches}</span>
      </div>
      <div className="space-y-1 text-center">
        <div className="text-xl font-semibold">{line.en}</div>
        <div className="text-sm text-muted">{line.th}</div>
      </div>
      <div className="flex justify-center gap-3">
        <button type="button" onClick={() => speak(line.en, p.rate)} className="btn-primary px-5 py-3 text-lg">
          🔊 ฟัง
        </button>
        <button type="button" onClick={() => speak(line.en, slow)} className="btn-ghost px-5 py-3 text-lg">
          🐢 ช้า
        </button>
      </div>
      <p className="text-center text-sm text-muted">กด 🎙️ แล้วพูดตาม หรือพิมพ์สิ่งที่พูด ไม่ต้องกลัวผิด ขั้นนี้ฝึกให้ปากชิน</p>
      <LineRecorder value={said} onChange={(v) => { setSaid(v); setChecked(false); }} onEnter={check} />
      {result && (
        <div className={`rounded-xl p-3 text-sm ${ok ? "bg-good-soft" : "bg-accent-soft"}`}>
          <div className="flex flex-wrap gap-1">
            {result.words.map((w, k) => (
              <span key={k} className={w.ok ? "text-good" : "text-bad underline"}>
                {w.w}
              </span>
            ))}
          </div>
          <div className="mt-1">{ok ? "✓ ดีมาก ใกล้เคียงแล้ว" : "ไม่เป็นไร ฟังอีกครั้งแล้วลองใหม่ หรือไปประโยคถัดไปก็ได้"}</div>
        </div>
      )}
      <ErrorNote error={error} />
      <div className="flex gap-3">
        <button type="button" onClick={check} disabled={!said.trim()} className="btn-ghost flex-1">
          ตรวจ
        </button>
        <button type="button" onClick={next} disabled={pending} className="btn-primary flex-1">
          {i + 1 < lines.length ? "ต่อไป →" : "จบ → ไปฝึกรูปประโยค"}
        </button>
      </div>
    </section>
  );
}

// ───────────── 3. Frames ─────────────

function FramesStep(p: Props) {
  const go = useNav(p);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ pct: number; items: { key: string; ok: boolean; score: number }[] } | null>(null);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const byKey = new Map(result?.items.map((r) => [r.key, r]));
  const answered = p.drill.filter((d) => answers[d.key]?.trim()).length;

  const submit = () =>
    start(async () => {
      const r = await submitFrameDrill({ unitId: p.unit.id, seed: p.seed, date: p.date, answers, taskId: p.taskId });
      if (r.error) setError(r.error);
      else {
        setResult(r);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });

  const passed = !!result && result.pct >= STEP_PASS;

  return (
    <section className="space-y-3">
      {result ? (
        <div className={`card space-y-3 ${passed ? "bg-good-soft" : "bg-accent-soft"}`}>
          <div className="text-3xl font-bold tabular-nums">{pct(result.pct)}</div>
          <p className="text-sm">
            {passed
              ? "เยี่ยมมาก ผ่านขั้นฝึกรูปประโยคแล้ว ถ้ายังพูดได้ไม่คล่อง ฝึกชุดใหม่ซ้ำได้อีก"
              : `ต้องได้ ${pct(STEP_PASS)} ขึ้นไป ดูประโยคที่ถูกด้านล่าง พูดตามสัก 2–3 รอบ แล้วลองชุดใหม่`}
          </p>
          <div className="flex flex-wrap gap-2">
            {passed && (
              <button type="button" onClick={() => go("use")} className="btn-primary">
                ไปขั้นใช้จริง →
              </button>
            )}
            <button type="button" onClick={() => go("frames", `&r=${newSeed()}`)} className="btn-ghost">
              ฝึกชุดใหม่
            </button>
          </div>
        </div>
      ) : (
        <div className="card text-sm">
          ดูความหมายภาษาไทยกับรูปประโยค แล้ว <b>พูดหรือพิมพ์ประโยคภาษาอังกฤษให้เต็ม</b> เช่น รูป <i>I&apos;m ___.</i> ความหมาย
          &quot;ฉันเป็นวิศวกร&quot; ตอบ <i>I&apos;m an engineer.</i>
        </div>
      )}
      <ol className="space-y-2">
        {p.drill.map((d, k) => {
          const r = byKey.get(d.key);
          return (
            <li key={d.key} className="card space-y-2 p-3">
              <div className="flex items-start gap-2 text-sm">
                <span className="text-muted tabular-nums">{k + 1}.</span>
                <div className="flex-1">
                  <div className="font-medium">{d.th}</div>
                  <div className="font-mono text-xs text-muted">{d.pattern}</div>
                </div>
                {r && <span className={r.ok ? "text-good" : "text-bad"}>{r.ok ? "✓" : pct(r.score)}</span>}
              </div>
              <LineRecorder
                value={answers[d.key] ?? ""}
                onChange={(v) => setAnswers((a) => ({ ...a, [d.key]: v }))}
                disabled={!!result}
              />
              {r && !r.ok && (
                <div className="flex items-center gap-2 text-sm">
                  <SpeakButton text={d.target} rate={p.rate} />
                  <span className="text-good">{d.target}</span>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <ErrorNote error={error} />
      {!result && (
        <button type="button" onClick={submit} disabled={pending || answered === 0} className="btn-primary w-full py-3 text-base">
          {pending ? "กำลังตรวจ…" : `ส่งคำตอบ (${answered}/${p.drill.length})`}
        </button>
      )}
    </section>
  );
}

// ───────────── 4. Use ─────────────

function UseStep(p: Props) {
  const { grammar, task } = p.unit;
  return (
    <section className="space-y-4">
      <div className="card space-y-2">
        <div className="eyebrow">ไวยากรณ์ที่ใช้ในหน่วยนี้</div>
        <h2 className="font-semibold">{grammar.title}</h2>
        <p className="text-sm leading-relaxed">{grammar.th}</p>
        <ul className="space-y-1 text-sm">
          {grammar.examples.map((e) => (
            <li key={e} className="flex items-center gap-1">
              <SpeakButton text={e.replace(/^.*→\s*/, "")} rate={p.rate} />
              {e}
            </li>
          ))}
        </ul>
      </div>
      <div className="card space-y-1">
        <div className="eyebrow">{task.kind === "speaking" ? "งานพูด" : "งานเขียน"}</div>
        <p className="font-medium">{task.text}</p>
        <p className="text-sm text-muted">{task.th}</p>
        {!p.aiEnabled && <p className="text-xs text-muted">ตอนนี้ไม่มี AI ตรวจ ให้ตรวจตัวเองตามเช็กลิสต์ด้านล่าง</p>}
      </div>
      <WorkEditor
        kind={task.kind}
        promptId={unitPromptId(p.unit.id)}
        date={p.date}
        taskId={p.taskId}
        aiEnabled={p.aiEnabled}
        checklist={task.checklist}
        wordsHint={task.kind === "writing" ? "30–60 words" : undefined}
      />
    </section>
  );
}

// ───────────── 5. Quiz ─────────────

type QuizResult = { pct: number; wrong: string[]; passed: boolean };

function QuizStep(p: Props) {
  const go = useNav(p);
  const items = p.unit.quiz.map((item, i) => ({
    item,
    key: unitQuizKey(p.unit.id, i),
    options: item.kind === "choice" ? shuffle([...item.options], `${p.date}:${p.unit.id}:${i}`) : [],
  }));
  const [qi, setQi] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [reported, setReported] = useState<Record<string, boolean>>({});
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const cur = items[qi];
  const audio = !result && cur ? cur.item.audio : undefined;

  useEffect(() => {
    if (audio) speak(audio, p.rate);
  }, [audio, qi, p.rate]);

  const set = (v: string) => setAnswers((a) => ({ ...a, [cur.key]: v }));
  const next = () => {
    if (qi + 1 < items.length) return setQi(qi + 1);
    start(async () => {
      window.speechSynthesis?.cancel();
      const r = await submitUnitQuiz({ unitId: p.unit.id, date: p.date, answers, taskId: p.taskId });
      if (r.error) setError(r.error);
      else setResult(r);
    });
  };
  const retry = () => {
    setAnswers({});
    setResult(null);
    setQi(0);
  };
  const report = async (key: string) => {
    const note = window.prompt("ข้อนี้มีปัญหาอะไร (ไม่ต้องพิมพ์ก็ได้)") ?? undefined;
    await reportItem(key, note);
    setReported((r) => ({ ...r, [key]: true }));
  };
  const reportLink = (key: string) =>
    reported[key] ? (
      <span className="text-xs text-muted">ขอบคุณ รายงานแล้ว</span>
    ) : (
      <button type="button" onClick={() => report(key)} className="text-xs text-muted hover:underline">
        รายงานข้อนี้
      </button>
    );

  if (result) {
    return (
      <section className="space-y-3">
        <div className={`card space-y-3 ${result.passed ? "bg-good-soft" : "bg-accent-soft"}`}>
          <div className="text-3xl font-bold tabular-nums">{pct(result.pct)}</div>
          {result.passed ? (
            <>
              <p className="text-sm">🎉 ผ่านหน่วยนี้แล้ว เพิ่มในรายการ &quot;ตอนนี้ทำได้แล้ว&quot;: {p.unit.canDo}</p>
              {p.nextUnit ? (
                <Link href={`/roadmap/unit/${p.nextUnit.id}?d=${p.date}`} className="btn-primary">
                  ไปหน่วย {p.nextUnit.n}: {p.nextUnit.title} →
                </Link>
              ) : (
                <Link href="/plan" className="btn-primary">
                  ผ่านครบทุกหน่วยแล้ว → ดู Roadmap และสอบด่าน
                </Link>
              )}
            </>
          ) : (
            <>
              <p className="text-sm">
                ต้องได้ {pct(STEP_PASS)} ขึ้นไป ดูข้อที่ยังพลาดด้านล่าง ทวนการฟังหรือรูปประโยคอีกรอบ แล้วลองใหม่ได้ทันที
              </p>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={retry} className="btn-primary">
                  ทำแบบทดสอบอีกครั้ง
                </button>
                <button type="button" onClick={() => go("listen")} className="btn-ghost">
                  ทวนการฟัง
                </button>
                <button type="button" onClick={() => go("frames", `&r=${newSeed()}`)} className="btn-ghost">
                  ฝึกรูปประโยคอีกครั้ง
                </button>
              </div>
            </>
          )}
        </div>
        <ol className="space-y-2">
          {items.map(({ item, key }, k) => {
            const ok = !result.wrong.includes(key);
            const given = answers[key] ?? "";
            const correct = item.kind === "choice" ? item.options[0] : item.audio;
            return (
              <li key={key} className="card space-y-1 p-3 text-sm">
                <div className="flex items-start gap-2">
                  <span className={ok ? "text-good" : "text-bad"}>{ok ? "✓" : "✗"}</span>
                  <div className="flex-1">
                    <div className="font-medium">
                      {k + 1}. {item.kind === "choice" ? item.q : "เขียนตามคำบอก"}
                    </div>
                    {item.audio && (
                      <div className="flex items-center gap-1 text-muted">
                        <SpeakButton text={item.audio} rate={p.rate} />
                        {item.audio}
                      </div>
                    )}
                    {!ok && (
                      <div>
                        คำตอบของคุณ: <span className="text-bad">{given || "—"}</span> · ที่ถูก: <span className="text-good">{correct}</span>
                      </div>
                    )}
                  </div>
                  {reportLink(key)}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    );
  }

  const answer = answers[cur.key] ?? "";
  return (
    <section className="card space-y-4">
      <div className="flex items-center justify-between text-sm text-muted">
        <span>
          ข้อ {qi + 1}/{items.length}
        </span>
        {reportLink(cur.key)}
      </div>
      {cur.item.audio !== undefined && (
        <div className="flex justify-center gap-3">
          <button type="button" onClick={() => speak(cur.item.audio!, p.rate)} className="btn-primary px-5 py-3 text-lg">
            🔊 ฟังอีกครั้ง
          </button>
          <button type="button" onClick={() => speak(cur.item.audio!, Math.max(0.5, p.rate * 0.7))} className="btn-ghost px-5 py-3 text-lg">
            🐢 ช้า
          </button>
        </div>
      )}
      {cur.item.kind === "choice" ? (
        <>
          <p className="text-center text-lg font-medium">{cur.item.q}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {cur.options.map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => set(o)}
                className={`rounded-xl border px-4 py-3 text-left ${answer === o ? "border-brand bg-brand-soft" : "border-line bg-white hover:bg-paper"}`}
              >
                {o}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <p className="text-center text-sm text-muted">ฟังแล้วพิมพ์ประโยคที่ได้ยิน</p>
          <input
            className="input"
            value={answer}
            onChange={(e) => set(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && answer.trim() && next()}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="Type what you hear…"
          />
        </>
      )}
      <ErrorNote error={error} />
      <div className="flex gap-3">
        {qi > 0 && (
          <button type="button" onClick={() => setQi(qi - 1)} className="btn-ghost">
            ← ก่อนหน้า
          </button>
        )}
        <button type="button" onClick={next} disabled={pending || !answer.trim()} className="btn-primary flex-1">
          {pending ? "กำลังตรวจ…" : qi + 1 < items.length ? "ต่อไป →" : "ส่งคำตอบ"}
        </button>
      </div>
    </section>
  );
}
