import type { Feedback } from "@/lib/types";
import { LevelBadge } from "./Level";

export function FeedbackView({ fb }: { fb: Feedback }) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-4">
        <div>
          <div className="eyebrow">CEFR</div>
          <LevelBadge level={fb.cefr} size="lg" />
        </div>
        <div>
          <div className="eyebrow">IELTS (est.)</div>
          <div className="text-2xl font-bold tabular-nums">{fb.ielts_band.toFixed(1)}</div>
        </div>
        <p className="min-w-60 flex-1 text-sm">{fb.summary_th}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {(
          [
            ["Task / Fluency", fb.criteria.task],
            ["Coherence & Cohesion", fb.criteria.coherence],
            ["Lexical Resource", fb.criteria.lexical],
            ["Grammatical Range & Accuracy", fb.criteria.grammar],
          ] as const
        ).map(([k, v]) => (
          <div key={k} className="rounded-xl bg-paper p-3">
            <div className="mb-1 text-xs font-semibold text-muted">{k}</div>
            <p className="text-sm">{v}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <h4 className="mb-2 text-sm font-semibold text-good">จุดแข็ง</h4>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {fb.strengths.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-2 text-sm font-semibold text-accent">สิ่งที่ควรพัฒนาต่อ</h4>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {fb.improvements.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      </div>

      {fb.corrections.length > 0 && (
        <div>
          <h4 className="mb-2 text-sm font-semibold">จุดที่แก้ไข</h4>
          <div className="space-y-2">
            {fb.corrections.map((c, i) => (
              <div key={i} className="rounded-xl border border-line p-3 text-sm">
                <div>
                  <span className="text-bad line-through">{c.original}</span>
                  <span className="mx-2 text-muted">→</span>
                  <span className="font-medium text-good">{c.corrected}</span>
                </div>
                <div className="mt-1 text-muted">{c.why_th}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <details className="rounded-xl bg-brand-soft p-4">
        <summary className="cursor-pointer text-sm font-semibold text-brand">ตัวอย่างฉบับปรับให้สูงขึ้น 1 ระดับ</summary>
        <p className="mt-3 text-sm leading-relaxed whitespace-pre-line">{fb.improved_version}</p>
      </details>
    </div>
  );
}
