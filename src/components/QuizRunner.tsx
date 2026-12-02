"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { submitQuiz, type QuizResult } from "@/app/actions";
import type { ClientQuestion } from "@/lib/quiz";

export interface QuizQuestion extends ClientQuestion {
  context?: string;
}

export function QuizRunner(props: {
  kind: "grammar" | "checkpoint" | "review";
  source: string;
  date: string;
  taskId: string;
  questions: QuizQuestion[];
  doneHref?: string;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const [pending, start] = useTransition();
  const answered = Object.keys(answers).length;

  const submit = () =>
    start(async () => {
      const r = await submitQuiz({
        kind: props.kind,
        source: props.source,
        date: props.date,
        taskId: props.taskId,
        keys: props.questions.map((q) => q.key),
        answers,
      });
      setResult(r);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

  const byKey = new Map(result?.details.map((d) => [d.key, d]));

  return (
    <div className="space-y-4">
      {result && (
        <div className={`card ${result.correct / result.total >= 0.7 ? "bg-good-soft" : "bg-accent-soft"}`}>
          <div className="flex flex-wrap items-center gap-4">
            <div className="text-3xl font-bold tabular-nums">
              {result.correct}/{result.total}
            </div>
            <p className="flex-1 text-sm">
              {result.correct / result.total >= 0.85
                ? "ยอดเยี่ยม! เข้าใจหัวข้อนี้ดีแล้ว"
                : result.correct / result.total >= 0.6
                  ? "ดีแล้ว ข้อที่ผิดถูกเก็บไว้ทบทวนในวันอาทิตย์"
                  : "ยังไม่แม่น อ่านคำอธิบายอีกครั้ง ข้อที่ผิดจะกลับมาให้ทบทวน"}
            </p>
            <Link href={props.doneHref ?? "/"} className="btn-primary">
              กลับหน้าวันนี้
            </Link>
          </div>
        </div>
      )}

      {props.questions.map((q, i) => {
        const r = byKey.get(q.key);
        return (
          <div key={q.key} className="card">
            {q.context && <div className="mb-1 text-xs text-muted italic">{q.context}</div>}
            <div className="mb-3 font-medium">
              <span className="mr-2 text-muted tabular-nums">{i + 1}.</span>
              {q.q}
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {q.options.map((o) => {
                const chosen = answers[q.key] === o;
                const isCorrect = r && o === r.correct;
                const isWrongPick = r && chosen && !r.ok;
                return (
                  <button
                    key={o}
                    type="button"
                    disabled={!!result}
                    onClick={() => setAnswers((a) => ({ ...a, [q.key]: o }))}
                    className={`rounded-xl border px-3 py-2 text-left text-sm transition ${
                      isCorrect
                        ? "border-good bg-good-soft font-medium"
                        : isWrongPick
                          ? "border-bad bg-bad-soft"
                          : chosen
                            ? "border-brand bg-brand-soft"
                            : "border-line hover:border-brand/40"
                    }`}
                  >
                    {o}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      {!result && (
        <div className="sticky bottom-4 flex items-center justify-between gap-3 rounded-2xl border border-line bg-white/95 p-3 shadow-lg backdrop-blur">
          <span className="text-sm text-muted">
            ตอบแล้ว {answered}/{props.questions.length}
          </span>
          <button className="btn-primary" disabled={pending || answered === 0} onClick={submit}>
            {pending ? "กำลังตรวจ…" : "ส่งคำตอบ"}
          </button>
        </div>
      )}
    </div>
  );
}
