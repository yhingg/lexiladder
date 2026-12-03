import Link from "next/link";
import { formatThaiDate } from "@/lib/date";
import { listRetries } from "@/lib/store";

/** "Speak again with the advice" button plus the retries already made for one speaking source. */
export async function RetryPanel({ src, date }: { src: string; date?: string }) {
  const retries = await listRetries(src);
  return (
    <div className="space-y-3 rounded-xl bg-brand-soft p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm">
          อยากลองพูดใหม่โดยใช้คำแนะนำนี้? ฝึกได้ไม่จำกัด <b>ไม่นับคะแนน</b> คะแนนที่นับคือครั้งแรกเสมอ
        </p>
        <Link href={`/retry?src=${encodeURIComponent(src)}${date ? `&d=${date}` : ""}`} className="btn-primary">
          🔁 พูดอีกครั้งตามคำแนะนำ
        </Link>
      </div>
      {retries.length > 0 && (
        <div>
          <p className="mb-1 text-xs font-semibold text-muted">ฝึกซ้ำแล้ว {retries.length} ครั้ง</p>
          <ul className="space-y-1 text-sm">
            {retries.map((r, i) => (
              <li key={r.id}>
                <Link href={`/work/${r.id}`} className="text-brand hover:underline">
                  ครั้งที่ {i + 1} · {formatThaiDate(r.date)}
                  {r.feedback ? ` · คะแนน ${r.feedback.score.toFixed(1)}` : ""}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
