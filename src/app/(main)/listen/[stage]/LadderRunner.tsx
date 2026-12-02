"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { speak } from "@/components/SpeakButton";
import { compareDictation, LADDER_MAX, LADDER_PASS, type LadderResult, type LadderSession } from "@/lib/ladder";
import { submitLadder } from "@/app/actions";

type Phase = "learn" | "choice" | "dict" | "result";

const spoken = (en: string) => en.replace(/ \/ /g, " … ");
const lines = (en: string) => en.split(" / ");

export function LadderRunner({ session, date, isCurrent }: { session: LadderSession; date: string; isCurrent: boolean }) {
  const { stage, learn, choice, dictation } = session;
  const router = useRouter();
  const slow = Math.max(0.5, Math.round(stage.rate * 0.7 * 100) / 100);

  const [phase, setPhase] = useState<Phase>("learn");
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [showAll, setShowAll] = useState(false);
  const [playingAll, setPlayingAll] = useState(false);
  const stopRef = useRef(false);

  const [qi, setQi] = useState(0);
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [di, setDi] = useState(0);
  const [typed, setTyped] = useState("");
  const [dict, setDict] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);

  const [result, setResult] = useState<LadderResult | null>(null);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  const play = (text: string, s = false) => speak(spoken(text), s ? slow : stage.rate);

  // Auto-play each new question once it appears.
  const q = choice[qi];
  const dq = dictation[di];
  const autoText = phase === "choice" ? q?.en : phase === "dict" ? dq?.target : undefined;
  useEffect(() => {
    if (autoText) speak(spoken(autoText), stage.rate);
  }, [autoText, stage.rate]);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const playAll = () => {
    if (playingAll) {
      stopRef.current = true;
      window.speechSynthesis?.cancel();
      setPlayingAll(false);
      return;
    }
    stopRef.current = false;
    setPlayingAll(true);
    // Each item twice, with a short pause, like a teacher repeating for a child.
    const queue = learn.flatMap((i) => [i.en, i.en]);
    const next = (k: number) => {
      if (stopRef.current || k >= queue.length) {
        setPlayingAll(false);
        return;
      }
      speak(spoken(queue[k]), stage.rate, () => setTimeout(() => next(k + 1), 700));
    };
    next(0);
  };

  const startChoice = () => {
    stopRef.current = true;
    window.speechSynthesis?.cancel();
    setPlayingAll(false);
    setPhase("choice");
  };

  const finish = (finalDict: Record<string, string>) => {
    setPhase("result");
    startTransition(async () => {
      const res = await submitLadder({ stage: stage.n, date, choices, dictation: finalDict });
      if (res.error || !res.result) setError(res.error ?? "บันทึกไม่สำเร็จ");
      else setResult(res.result);
    });
  };

  const nextChoice = () => {
    if (qi + 1 < choice.length) setQi(qi + 1);
    else if (dictation.length) setPhase("dict");
    else finish({});
  };

  const nextDict = () => {
    const cur = dictation[di];
    if (!cur) return;
    const merged = { ...dict, [cur.key]: typed };
    setDict(merged);
    setTyped("");
    setChecked(false);
    if (di + 1 < dictation.length) setDi(di + 1);
    else finish(merged);
  };

  const retry = () => {
    router.push(`/listen/${stage.n}?d=${date}&r=${Math.random().toString(36).slice(2, 10)}`);
  };

  const steps: [Phase, string][] = [
    ["learn", "1 ฟังให้คุ้นหู"],
    ["choice", "2 ฟังแล้วเลือก"],
    ...(dictation.length ? ([["dict", "3 ฟังแล้วพิมพ์"]] as [Phase, string][]) : []),
    ["result", "ผลลัพธ์"],
  ];
  const stepIndex = steps.findIndex(([p]) => p === phase);

  return (
    <div className="space-y-4">
      <ol className="flex flex-wrap gap-2 text-xs">
        {steps.map(([p, label], i) => (
          <li
            key={p}
            className={`rounded-full px-3 py-1 font-semibold ${
              i === stepIndex ? "bg-brand text-white" : i < stepIndex ? "bg-good-soft text-good" : "bg-paper text-muted"
            }`}
          >
            {label}
          </li>
        ))}
      </ol>

      {phase === "learn" && (
        <section className="space-y-3">
          <div className="card flex flex-wrap items-center gap-3">
            <p className="flex-1 text-sm">
              กด 🔊 ฟังทีละอัน <b>ลองเดาความหมายก่อน</b> แล้วค่อยกดดูคำตอบ ฟังซ้ำได้ไม่จำกัด
            </p>
            <button type="button" onClick={playAll} className="btn-ghost">
              {playingAll ? "⏹ หยุด" : "▶ เล่นทั้งหมด (ซ้ำ 2 รอบ)"}
            </button>
            <label className="flex items-center gap-2 text-sm text-muted">
              <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} />
              แสดงทั้งหมด
            </label>
          </div>
          <ul className="space-y-2">
            {learn.map((item) => {
              const open = showAll || revealed[item.key];
              return (
                <li key={item.key} className="card flex items-center gap-3 p-3">
                  <button type="button" onClick={() => play(item.en)} className="btn-primary size-11 shrink-0 p-0 text-lg" title="ฟัง">
                    🔊
                  </button>
                  <button type="button" onClick={() => play(item.en, true)} className="btn-ghost size-11 shrink-0 p-0 text-lg" title="ฟังช้า">
                    🐢
                  </button>
                  {item.emoji && <span className="text-2xl">{item.emoji}</span>}
                  <div className="min-w-0 flex-1">
                    {open ? (
                      <>
                        <div className="font-medium">
                          {lines(item.en).map((l, i) => (
                            <div key={i}>{l}</div>
                          ))}
                        </div>
                        <div className="text-sm text-muted">{item.th}</div>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setRevealed({ ...revealed, [item.key]: true })}
                        className="text-sm text-brand hover:underline"
                      >
                        ดูคำและความหมาย
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          <button type="button" onClick={startChoice} className="btn-primary w-full py-3 text-base">
            ฟังจนคุ้นแล้ว → ไปทดสอบ
          </button>
        </section>
      )}

      {phase === "choice" && q && (
        <section className="card space-y-4">
          <div className="flex items-center justify-between text-sm text-muted">
            <span>
              ข้อ {qi + 1}/{choice.length}
            </span>
            <span>ฟังแล้วเลือกความหมาย</span>
          </div>
          <div className="flex justify-center gap-3">
            <button type="button" onClick={() => play(q.en)} className="btn-primary px-6 py-4 text-xl">
              🔊 ฟังอีกครั้ง
            </button>
            <button type="button" onClick={() => play(q.en, true)} className="btn-ghost px-5 py-4 text-xl">
              🐢 ช้า
            </button>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {q.options.map((o) => {
              const picked = choices[q.key];
              const answered = picked !== undefined;
              const correct = learn.find((i) => i.key === q.key)?.th === o.th;
              const tone = !answered
                ? "border-line bg-white hover:border-brand"
                : correct
                  ? "border-good bg-good-soft"
                  : picked === o.th
                    ? "border-bad bg-bad-soft"
                    : "border-line bg-white opacity-60";
              return (
                <button
                  key={o.th}
                  type="button"
                  disabled={answered}
                  onClick={() => setChoices({ ...choices, [q.key]: o.th })}
                  className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${tone}`}
                >
                  {o.emoji && <span className="text-2xl">{o.emoji}</span>}
                  <span>{o.th}</span>
                </button>
              );
            })}
          </div>
          {choices[q.key] !== undefined && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-paper p-3">
              <div>
                <div className="text-xs text-muted">ที่ได้ยินคือ</div>
                {lines(q.en).map((l, i) => (
                  <div key={i} className="font-medium">
                    {l}
                  </div>
                ))}
              </div>
              <button type="button" onClick={nextChoice} className="btn-primary">
                {qi + 1 < choice.length ? "ข้อต่อไป →" : dictation.length ? "ไปขั้นพิมพ์ →" : "ดูผล →"}
              </button>
            </div>
          )}
        </section>
      )}

      {phase === "dict" && dq && (
        <section className="card space-y-4">
          <div className="flex items-center justify-between text-sm text-muted">
            <span>
              ข้อ {di + 1}/{dictation.length}
            </span>
            <span>ฟังแล้วพิมพ์สิ่งที่ได้ยิน{stage.band === "dialogues" ? " (เฉพาะประโยคแรก)" : stage.band === "stories" ? " (เฉพาะประโยคแรก)" : ""}</span>
          </div>
          <div className="flex justify-center gap-3">
            <button type="button" onClick={() => play(dq.target)} className="btn-primary px-6 py-4 text-xl">
              🔊 ฟัง
            </button>
            <button type="button" onClick={() => play(dq.target, true)} className="btn-ghost px-5 py-4 text-xl">
              🐢 ช้า
            </button>
          </div>
          <input
            autoFocus
            value={typed}
            disabled={checked}
            onChange={(e) => setTyped(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !checked) setChecked(true);
            }}
            placeholder="พิมพ์ภาษาอังกฤษที่ได้ยิน…"
            className="input text-base"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
          />
          {!checked ? (
            <div className="flex gap-2">
              <button type="button" onClick={() => setChecked(true)} className="btn-primary flex-1">
                ตรวจ
              </button>
              <button
                type="button"
                onClick={() => {
                  setTyped("");
                  setChecked(true);
                }}
                className="btn-ghost"
              >
                ฟังไม่ออก
              </button>
            </div>
          ) : (
            <DictationFeedback target={dq.target} given={typed} onNext={nextDict} last={di + 1 >= dictation.length} />
          )}
        </section>
      )}

      {phase === "result" && (
        <section className="space-y-4">
          {pending || (!result && !error) ? (
            <div className="card text-center text-muted">กำลังตรวจและบันทึก…</div>
          ) : error ? (
            <div className="card border-bad/30 bg-bad-soft text-sm">{error}</div>
          ) : result ? (
            <>
              <div className={`card text-center ${result.passed ? "border-good/30 bg-good-soft" : "border-accent/30 bg-accent-soft"}`}>
                <div className="text-5xl font-bold tabular-nums">{Math.round(result.pct * 100)}%</div>
                <div className="mt-2 text-lg font-semibold">
                  {result.passed ? "ผ่านขั้นนี้แล้ว! 🎉" : `ยังไม่ถึง ${Math.round(LADDER_PASS * 100)}% ฝึกอีกรอบนะ`}
                </div>
                <p className="mt-1 text-sm text-muted">
                  {result.passed
                    ? isCurrent && stage.n < LADDER_MAX
                      ? `ปลดล็อกขั้น ${stage.n + 1} แล้ว`
                      : "ทบทวนได้ดีมาก"
                    : "รอบหน้าระบบจะยกข้อที่พลาดมาให้ฝึกก่อน การฟังซ้ำคือหัวใจของการฝึกฟัง"}
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {result.passed && stage.n < LADDER_MAX && (
                    <Link href={`/listen/${stage.n + 1}?d=${date}`} className="btn-primary">
                      ไปขั้น {stage.n + 1} →
                    </Link>
                  )}
                  <button type="button" onClick={retry} className={result.passed ? "btn-ghost" : "btn-primary"}>
                    ฝึกขั้นนี้อีกรอบ
                  </button>
                  <Link href={`/listen?d=${date}`} className="btn-ghost">
                    ดูทุกขั้น
                  </Link>
                </div>
              </div>

              {(result.choice.some((c) => !c.ok) || result.dictation.some((d) => d.score < 1)) && (
                <div className="card space-y-3">
                  <h2 className="text-sm font-semibold">ฟังข้อที่พลาดอีกครั้ง</h2>
                  <ul className="divide-y divide-line">
                    {result.choice
                      .filter((c) => !c.ok)
                      .map((c) => (
                        <li key={`c-${c.key}`} className="flex items-center gap-3 py-2">
                          <button type="button" onClick={() => play(c.en)} className="btn-ghost size-9 shrink-0 p-0">
                            🔊
                          </button>
                          <div className="min-w-0 text-sm">
                            <div className="font-medium">{c.en.replace(/ \/ /g, " — ")}</div>
                            <div className="text-muted">
                              {c.correct} <span className="text-bad">(คุณเลือก: {c.given || "–"})</span>
                            </div>
                          </div>
                        </li>
                      ))}
                    {result.dictation
                      .filter((d) => d.score < 1)
                      .map((d) => (
                        <li key={`d-${d.key}`} className="flex items-center gap-3 py-2">
                          <button type="button" onClick={() => play(d.target)} className="btn-ghost size-9 shrink-0 p-0">
                            🔊
                          </button>
                          <div className="min-w-0 text-sm">
                            <WordMarks words={d.words} />
                            <div className="text-muted">คุณพิมพ์: {d.given || "–"}</div>
                          </div>
                        </li>
                      ))}
                  </ul>
                </div>
              )}
            </>
          ) : null}
        </section>
      )}
    </div>
  );
}

function WordMarks({ words }: { words: { w: string; ok: boolean }[] }) {
  return (
    <div className="flex flex-wrap gap-x-1.5 font-medium">
      {words.map((x, i) => (
        <span key={i} className={x.ok ? "text-good" : "rounded bg-bad-soft px-1 text-bad"}>
          {x.w}
        </span>
      ))}
    </div>
  );
}

function DictationFeedback({
  target,
  given,
  onNext,
  last,
}: {
  target: string;
  given: string;
  onNext: () => void;
  last: boolean;
}) {
  const { score, words } = compareDictation(target, given);
  return (
    <div className="space-y-3 rounded-xl bg-paper p-3">
      <div className="text-xs text-muted">
        ประโยคที่ถูกต้อง (คำสีแดง = คำที่ยังฟังไม่ออก) · ได้ {Math.round(score * 100)}%
      </div>
      <div className="text-base">{target}</div>
      <WordMarks words={words} />
      <button type="button" onClick={onNext} className="btn-primary w-full">
        {last ? "ส่งและดูผล →" : "ข้อต่อไป →"}
      </button>
    </div>
  );
}
