import Link from "next/link";
import { AI_ENABLED } from "@/lib/ai";
import { isDate, today } from "@/lib/date";
import { isRetrySrc, resolveRetrySource } from "@/lib/retry";
import { RetryEditor } from "./RetryEditor";

export default async function RetryPage({ searchParams }: { searchParams: Promise<{ src?: string; d?: string }> }) {
  const { src, d } = await searchParams;
  const source = isRetrySrc(src) ? await resolveRetrySource(src) : null;
  const date = isDate(d) ? d : today();

  if (!source) {
    return (
      <div className="mx-auto max-w-xl space-y-4 py-10 text-center">
        <div className="text-4xl">🔎</div>
        <h1 className="text-xl font-bold">ไม่พบงานต้นฉบับ</h1>
        <p className="text-muted">งานพูดที่จะฝึกซ้ำอาจถูกลบไปแล้ว เลือกงานใหม่จากหน้าความก้าวหน้าได้</p>
        <Link href="/progress" className="btn-primary">
          ไปหน้าความก้าวหน้า
        </Link>
      </div>
    );
  }

  const fb = source.firstFeedback;
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href={source.backHref} className="text-sm text-muted hover:text-ink">
        ← ผลครั้งแรก
      </Link>
      <div>
        <div className="eyebrow">🔁 ฝึกพูดซ้ำ · ไม่นับคะแนน</div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">{source.promptText}</h1>
        <p className="mt-1 text-sm text-muted">ลองพูดใหม่โดยใช้คำแนะนำด้านล่าง ไม่ต้องกลัวผิด รอบนี้เป็นการฝึกล้วน ๆ</p>
      </div>

      <section className="card space-y-4">
        <h2 className="text-lg font-semibold">คำแนะนำจากครั้งแรก</h2>
        {fb ? (
          <>
            {fb.improvements.length > 0 && (
              <div>
                <p className="mb-1 text-sm font-semibold">สิ่งที่ควรปรับ</p>
                <ul className="list-disc space-y-1 pl-5 text-sm">
                  {fb.improvements.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            )}
            {fb.corrections.length > 0 && (
              <div>
                <p className="mb-1 text-sm font-semibold">คำที่ควรแก้</p>
                <ul className="space-y-1 text-sm">
                  {fb.corrections.map((c) => (
                    <li key={c.original}>
                      <span className="text-bad line-through">{c.original}</span> → <span className="text-good">{c.corrected}</span>
                      <span className="text-muted"> · {c.why_th}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div>
              <p className="mb-1 text-sm font-semibold">ตัวอย่างฉบับปรับปรุง (พูดตามได้)</p>
              <p className="rounded-xl bg-paper p-3 text-sm leading-relaxed whitespace-pre-line">{fb.improved_version}</p>
            </div>
          </>
        ) : (
          <p className="text-sm">
            ครั้งแรกยังไม่มีคำแนะนำจาก AI · คำตอบครั้งแรก: <span className="text-muted">{source.firstText || "(ไม่ได้ตอบ)"}</span>
          </p>
        )}
      </section>

      <RetryEditor src={source.src} date={date} aiEnabled={AI_ENABLED} />
    </div>
  );
}
