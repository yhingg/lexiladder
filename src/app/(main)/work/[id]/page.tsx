import Link from "next/link";
import { notFound } from "next/navigation";
import { getWork } from "@/lib/store";
import { FeedbackView } from "@/components/FeedbackView";
import { LevelBadge } from "@/components/Level";
import { RetryPanel } from "@/components/RetryPanel";
import { formatThaiDate } from "@/lib/date";
import { resolveRetrySource } from "@/lib/retry";

export default async function WorkPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ warn?: string }>;
}) {
  const [{ id }, { warn }] = await Promise.all([params, searchParams]);
  const w = await getWork(id);
  if (!w) notFound();
  // A unit task ("u:<unitId>:task") continues with that unit's quiz.
  const unitId = /^u:(s\du\d{2}):task$/.exec(w.promptId)?.[1];
  // A retry is practice: it shows the first attempt's score next to this one and never counts.
  const source = w.retryOf ? await resolveRetrySource(w.retryOf) : null;
  const firstScore = source?.firstFeedback?.score;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/" className="text-sm text-muted hover:text-ink">
        ← วันนี้
      </Link>
      <div>
        <div className="flex items-center gap-2">
          <span className="eyebrow">
            {w.kind === "writing" ? "Writing" : "Speaking"} · {formatThaiDate(w.date)}
          </span>
          {w.retryOf ? (
            <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-semibold">🔁 ฝึกซ้ำ · ไม่นับคะแนน</span>
          ) : (
            <LevelBadge level={w.level} size="sm" />
          )}
        </div>
        <h1 className="mt-2 text-xl font-bold tracking-tight">{w.promptText}</h1>
      </div>

      {warn && (
        <div className="rounded-xl bg-accent-soft p-3 text-sm">ตอนนี้ AI ตรวจไม่ได้ แต่บันทึกงานของคุณไว้แล้ว</div>
      )}

      <section className="card">
        <h2 className="mb-2 text-sm font-semibold text-muted">
          {w.kind === "writing" ? "งานเขียนของคุณ" : "สิ่งที่คุณพูด (ถอดความ)"}
        </h2>
        <p className="leading-relaxed whitespace-pre-line">{w.text}</p>
      </section>

      {w.retryOf && w.feedback && firstScore !== undefined && (
        <section className="card flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm">
            ครั้งแรก <b className="tabular-nums">{firstScore.toFixed(1)}</b> → ครั้งนี้{" "}
            <b className="tabular-nums">{w.feedback.score.toFixed(1)}</b>
            <span className="ml-2 text-muted">
              {w.feedback.score > firstScore ? "ดีขึ้นแล้ว 🎉" : w.feedback.score === firstScore ? "เท่าเดิม ลองอีกรอบได้" : "ไม่เป็นไร ลองอีกรอบได้"}
            </span>
          </div>
          <span className="text-xs text-muted">คะแนนที่นับยังเป็นครั้งแรก</span>
        </section>
      )}

      {w.feedback ? (
        <section className="card">
          <h2 className="mb-4 text-lg font-semibold">ผลประเมินจาก AI examiner</h2>
          <FeedbackView fb={w.feedback} />
        </section>
      ) : (
        <section className="card space-y-2 text-sm">
          <p>{w.retryOf ? "รอบฝึกนี้ยังไม่มีผลจาก AI" : <>ประเมินตนเอง: <b>{w.selfRating ?? 0}/5</b></>}</p>
          <p className="text-muted">
            ตั้งค่า <code>ANTHROPIC_API_KEY</code> เพื่อให้ AI ตรวจงานตามเกณฑ์ CEFR/IELTS พร้อมจุดแก้ไขและตัวอย่างที่ดีขึ้น
          </p>
        </section>
      )}

      {w.kind === "speaking" && !w.retryOf && <RetryPanel src={`work:${w.id}`} />}

      {w.retryOf ? (
        <div className="flex flex-wrap gap-3">
          <Link href={`/retry?src=${encodeURIComponent(w.retryOf)}`} className="btn-primary">
            🔁 พูดอีกครั้ง
          </Link>
          {source && (
            <Link href={source.backHref} className="btn-ghost">
              ดูผลครั้งแรก
            </Link>
          )}
        </div>
      ) : unitId ? (
        <Link href={`/roadmap/unit/${unitId}?step=quiz&d=${w.date}`} className="btn-primary">
          ไปแบบทดสอบท้ายหน่วย →
        </Link>
      ) : (
        <Link href="/" className="btn-primary">
          กลับหน้าวันนี้ →
        </Link>
      )}
    </div>
  );
}
