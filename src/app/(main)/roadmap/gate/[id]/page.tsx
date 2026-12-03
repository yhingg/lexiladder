import Link from "next/link";
import { notFound } from "next/navigation";
import { FeedbackView } from "@/components/FeedbackView";
import { RetryPanel } from "@/components/RetryPanel";
import { findUnit, stageInfo } from "@/content/roadmap";
import { AI_ENABLED } from "@/lib/ai";
import { SKILL_INFO } from "@/lib/cefr";
import { formatThaiDate } from "@/lib/date";
import { getItem } from "@/lib/items";
import { resolveRetrySource } from "@/lib/retry";
import { GATE_FLOOR, GATE_PASS, liveRemedialTasks, ROADMAP_DONE } from "@/lib/roadmap";
import { getRoadmap } from "@/lib/store";
import type { GateSection, UnitStep } from "@/lib/types";
import { Regrade } from "./Regrade";

const ORDER: GateSection[] = ["listening", "reading", "use", "writing", "speaking"];
const STEP_TH: Record<UnitStep, string> = {
  listen: "ฟังให้คุ้นหู",
  shadow: "พูดตาม",
  frames: "ฝึกรูปประโยค",
  use: "ใช้จริง",
  quiz: "แบบทดสอบท้ายหน่วย",
};
const pct = (x: number) => `${Math.round(x * 100)}%`;

// Server actions on this page wait for AI grading (two parallel calls, each capped at 120 s).
export const maxDuration = 300;

export default async function GateResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const rm = await getRoadmap();
  const attempt = rm?.gates.find((g) => g.id === id);
  if (!rm || !attempt) notFound();

  const stage = stageInfo(attempt.stage)!;
  const nextStage = stageInfo(attempt.stage + 1);
  const isLatest = rm.gates.filter((g) => g.stage === attempt.stage).at(-1)?.id === attempt.id;
  const remedial = attempt.status === "failed" && isLatest && rm.remedial?.stage === attempt.stage ? rm.remedial : null;
  const remTasks = remedial ? liveRemedialTasks(remedial) : [];
  const remDone = remTasks.filter((t) => remedial!.done.includes(t)).length;
  // Speaking again with the advice is practice only; it needs the form's question to still exist.
  const canRetry = !!attempt.speaking.text.trim() && !!(await resolveRetrySource(`gate:${attempt.id}`));
  const missed = attempt.missed.flatMap((key) => {
    const item = getItem(key);
    return item ? [{ key, q: item.q, correct: item.correct }] : [];
  });

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link href="/plan" className="text-sm text-muted hover:text-ink">
        ← Roadmap
      </Link>
      <div>
        <div className="eyebrow">
          ผลสอบด่าน {stage.n} · {formatThaiDate(attempt.date)}
        </div>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">{stage.th}</h1>
      </div>

      {attempt.status === "passed" && (
        <div className="card space-y-3 bg-good-soft">
          <div className="text-4xl">🎉</div>
          <h2 className="text-xl font-bold">ผ่านด่าน {stage.n} แล้ว!</h2>
          <p className="text-sm">
            ได้ {pct(attempt.overall ?? 0)} ทุกทักษะผ่านเกณฑ์ ตอนนี้คุณทำสิ่งเหล่านี้ได้แล้ว:
          </p>
          <ul className="list-disc space-y-0.5 pl-5 text-sm">
            {stage.canDo.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          {rm.stage >= ROADMAP_DONE || !nextStage ? (
            <Link href="/plan" className="btn-primary">
              🏆 ผ่านครบทุกด่านแล้ว → ดู Roadmap
            </Link>
          ) : (
            <Link href="/plan" className="btn-primary">
              ไปด่าน {nextStage.n}: {nextStage.th} →
            </Link>
          )}
        </div>
      )}

      {attempt.status === "failed" && (
        <div className="card space-y-3 bg-accent-soft">
          <h2 className="text-lg font-bold">รอบนี้ยังไม่ผ่าน และนั่นไม่เป็นไรเลย</h2>
          <p className="text-sm">
            ได้ {pct(attempt.overall ?? 0)} (ต้องได้ {pct(GATE_PASS)} และทุกทักษะไม่ต่ำกว่า {pct(GATE_FLOOR)}) ข้อสอบครั้งนี้บอกเราชัดแล้วว่าควรเสริมตรงไหน
            ระบบจัดบทซ่อมเฉพาะจุดให้แล้ว ทำทีละนิดตามแผนรายวัน แล้วสอบใหม่ด้วยข้อสอบชุดใหม่
          </p>
          {remedial ? (
            <div className="space-y-3 rounded-xl bg-white p-4 text-sm">
              <div>
                <span className="font-semibold">ทักษะที่จะเสริม:</span>{" "}
                {remedial.skills.map((s) => `${SKILL_INFO[s].icon} ${SKILL_INFO[s].th}`).join(" · ")}
              </div>
              <div>
                <span className="font-semibold">หน่วยที่จะทบทวน:</span>{" "}
                {remedial.units.flatMap((u) => findUnit(u)?.title ?? []).join(" · ")}
              </div>
              <ul className="space-y-1">
                {remTasks.map((t) => {
                  const [unitId, step] = t.split(":") as [string, UnitStep];
                  const done = remedial.done.includes(t);
                  return (
                    <li key={t} className={done ? "text-muted line-through" : ""}>
                      {done ? "☑" : "☐"} หน่วย {findUnit(unitId)?.n ?? "?"} {findUnit(unitId)?.title} · {STEP_TH[step] ?? step}
                    </li>
                  );
                })}
              </ul>
              <p>
                สอบใหม่ได้ตั้งแต่ <b>{formatThaiDate(remedial.until)}</b> เมื่อทำบทซ่อมครบ ({remDone}/{remTasks.length})
              </p>
              <Link href="/" className="btn-primary">
                เริ่มบทซ่อมในหน้าวันนี้ →
              </Link>
            </div>
          ) : (
            <Link href="/plan" className="btn-ghost">
              ดู Roadmap
            </Link>
          )}
        </div>
      )}

      {attempt.status === "pending-ai" && (
        <div className="card space-y-3 bg-accent-soft">
          <h2 className="text-lg font-bold">⏳ รอ AI ตรวจงานเขียนและพูด</h2>
          <p className="text-sm">
            ส่วนฟัง อ่าน และใช้ภาษาตรวจแล้ว ส่วนเขียนและพูดต้องให้ AI ตรวจก่อนจึงจะรู้ผลรวม คำตอบทั้งหมดบันทึกไว้แล้ว ไม่ต้องสอบใหม่
          </p>
          {!AI_ENABLED && <p className="text-xs text-muted">ตอนนี้ยังไม่ได้ตั้งค่า AI บนเครื่องนี้ ตั้งค่าแล้วค่อยกดตรวจอีกครั้ง</p>}
          <Regrade attemptId={attempt.id} />
        </div>
      )}

      <section className="card space-y-3">
        <h2 className="text-lg font-semibold">คะแนนแต่ละส่วน</h2>
        <ul className="space-y-3">
          {ORDER.map((s) => {
            const v = attempt.sections[s];
            return (
              <li key={s} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span>
                    {SKILL_INFO[s].icon} {SKILL_INFO[s].th}
                  </span>
                  <span className="font-semibold tabular-nums">
                    {v === null ? "รอ AI ตรวจ" : `${pct(v)} ${v >= GATE_PASS ? "✓" : v >= GATE_FLOOR ? "· พอใช้" : "· ต้องเสริม"}`}
                  </span>
                </div>
                <div className="relative h-2.5 overflow-hidden rounded-full bg-paper">
                  {v !== null && (
                    <div
                      className={`h-full ${v >= GATE_PASS ? "bg-good" : v >= GATE_FLOOR ? "bg-accent" : "bg-bad"}`}
                      style={{ width: pct(v) }}
                    />
                  )}
                  <span className="absolute inset-y-0 w-px bg-ink/40" style={{ left: pct(GATE_FLOOR) }} />
                  <span className="absolute inset-y-0 w-0.5 bg-ink/70" style={{ left: pct(GATE_PASS) }} />
                </div>
              </li>
            );
          })}
        </ul>
        <p className="text-xs text-muted">
          เส้นบาง = {pct(GATE_FLOOR)} (ขั้นต่ำของทุกทักษะ) · เส้นหนา = {pct(GATE_PASS)} (คะแนนรวมที่ต้องได้)
          {attempt.overall !== null && ` · คะแนนรวม ${pct(attempt.overall)}`}
        </p>
      </section>

      {(["writing", "speaking"] as const).map((s) => {
        const part = attempt[s];
        return (
          <section key={s} className="card space-y-3">
            <h2 className="text-lg font-semibold">
              {SKILL_INFO[s].icon} {SKILL_INFO[s].th}
            </h2>
            <p className="rounded-xl bg-paper p-3 text-sm whitespace-pre-line">{part.text || "(ไม่ได้ตอบ)"}</p>
            {part.feedback ? (
              <FeedbackView fb={part.feedback} />
            ) : (
              attempt.status !== "pending-ai" && <p className="text-sm text-muted">ไม่มีคำแนะนำจาก AI สำหรับส่วนนี้</p>
            )}
            {s === "speaking" && canRetry && <RetryPanel src={`gate:${attempt.id}`} />}
          </section>
        );
      })}

      {missed.length > 0 && (
        <section className="card space-y-2">
          <h2 className="text-lg font-semibold">ข้อที่พลาด ({missed.length})</h2>
          <ol className="space-y-2 text-sm">
            {missed.map((m) => (
              <li key={m.key} className="rounded-xl bg-paper p-3">
                <div>{m.q}</div>
                <div className="text-good">✓ {m.correct}</div>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
