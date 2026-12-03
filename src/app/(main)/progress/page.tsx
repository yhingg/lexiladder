import Link from "next/link";
import { redirect } from "next/navigation";
import { LevelBadge } from "@/components/Level";
import { getProfile, getRoadmap, getSrs, listCheckpoints, listDays, listPractice, listTests, listWork } from "@/lib/store";
import { LEVELS, scoreToLevel, SKILL_INFO, SKILLS } from "@/lib/cefr";
import { shortDate } from "@/lib/date";
import type { GateAttempt, TestResult, WorkEntry } from "@/lib/types";

export default async function ProgressPage() {
  const profile = await getProfile();
  if (!profile) redirect("/");
  const [tests, checkpoints, allWork, days, practice, srs, roadmap] = await Promise.all([
    listTests(),
    listCheckpoints(),
    listWork(),
    listDays(),
    listPractice(),
    getSrs(),
    getRoadmap(),
  ]);
  // Retries are practice: they sit under the work they retry, never as entries of their own.
  const work = allWork.filter((w) => !w.retryOf);
  const retriesOf = (id: string) => allWork.filter((w) => w.retryOf === `work:${id}`).reverse();
  const gates = [...(roadmap?.gates ?? [])].reverse();

  const activeDays = days.filter((d) => Object.keys(d.done).length > 0).length;
  const tasksDone = days.reduce((a, d) => a + Object.keys(d.done).length, 0);
  const practiceMinutes = practice.reduce((a, p) => a + p.minutes, 0);
  const wordsMastered = Object.values(srs).filter((c) => c.box >= 4).length;

  return (
    <div className="space-y-6">
      <div>
        <div className="eyebrow">Progress</div>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">ผลลัพธ์และความก้าวหน้า</h1>
      </div>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["วันที่เรียน", activeDays],
          ["งานที่ทำเสร็จ", tasksDone],
          ["คำศัพท์ที่จำแม่น", wordsMastered],
          ["นาทีฝึกอ่าน/ฟัง", practiceMinutes],
        ].map(([k, v]) => (
          <div key={k} className="card text-center">
            <div className="text-2xl font-bold tabular-nums">{v}</div>
            <div className="text-xs text-muted">{k}</div>
          </div>
        ))}
      </section>

      <section className="card">
        <h2 className="mb-1 text-lg font-semibold">ระดับรวม (CEFR ladder score) ตามการสอบแต่ละครั้ง</h2>
        <p className="mb-4 text-xs text-muted">1 = A1 … 6 = C2 · เอาเมาส์ชี้จุดเพื่อดูรายละเอียด</p>
        <ScoreChart tests={tests} />
      </section>

      <section className="card overflow-x-auto">
        <h2 className="mb-3 text-lg font-semibold">ประวัติการสอบวัดระดับ</h2>
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="text-left text-xs text-muted">
              <th className="py-2 font-semibold">วันที่</th>
              <th className="py-2 font-semibold">Overall</th>
              {SKILLS.map((s) => (
                <th key={s} className="py-2 font-semibold">
                  {SKILL_INFO[s].en.split(" ")[0]}
                </th>
              ))}
              <th className="py-2 text-right font-semibold">IELTS est.</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {[...tests].reverse().map((t) => (
              <tr key={t.id}>
                <td className="py-2">
                  <Link href={`/test/result/${t.id}`} className="text-brand hover:underline">
                    {shortDate(t.date)}
                  </Link>
                  <div className="text-[10px] text-muted">{t.kind === "placement" ? "placement" : "reassess"}</div>
                </td>
                <td className="py-2">
                  <LevelBadge level={t.overall.level} size="sm" />
                </td>
                {SKILLS.map((s) => (
                  <td key={s} className="py-2">
                    <LevelBadge level={t.skills[s].level} size="sm" />
                    <span className="ml-1 text-[11px] text-muted tabular-nums">{t.skills[s].score.toFixed(1)}</span>
                  </td>
                ))}
                <td className="py-2 text-right font-semibold tabular-nums">{t.ielts.overall.toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card">
          <h2 className="mb-3 text-lg font-semibold">แบบทดสอบรายสัปดาห์</h2>
          {checkpoints.length === 0 ? (
            <p className="text-sm text-muted">ยังไม่มี: ทำได้ในวันที่ 6 ของแต่ละสัปดาห์</p>
          ) : (
            <ul className="space-y-2">
              {checkpoints.map((c) => {
                const pct = Math.round((c.correct / c.total) * 100);
                return (
                  <li key={c.date} className="flex items-center gap-3 text-sm">
                    <span className="w-20 text-muted">{shortDate(c.date)}</span>
                    <span className="w-14">Wk {c.week}</span>
                    <div className="h-2 flex-1 rounded-full bg-line">
                      <div className="h-2 rounded-full bg-brand" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="w-12 text-right tabular-nums">{pct}%</span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="card">
          <h2 className="mb-3 text-lg font-semibold">ผลสอบด่าน</h2>
          <GateRows gates={gates} />
        </section>

        <section className="card">
          <h2 className="mb-3 text-lg font-semibold">งานเขียนและการพูด</h2>
          {work.length === 0 ? (
            <p className="text-sm text-muted">ยังไม่มีงาน</p>
          ) : (
            <ul className="divide-y divide-line">
              {work.slice(0, 12).map((w) => (
                <li key={w.id}>
                  <Link href={`/work/${w.id}`} className="flex items-center gap-3 py-2 text-sm hover:text-brand">
                    <span>{w.kind === "writing" ? "✍️" : "🗣️"}</span>
                    <span className="w-16 text-muted">{shortDate(w.date)}</span>
                    <span className="min-w-0 flex-1 truncate">{w.promptText}</span>
                    {w.feedback ? (
                      <>
                        <LevelBadge level={w.feedback.cefr} size="sm" />
                        <span className="w-8 text-right text-xs tabular-nums">{w.feedback.ielts_band.toFixed(1)}</span>
                      </>
                    ) : (
                      <span className="text-xs text-muted">self {w.selfRating ?? 0}/5</span>
                    )}
                  </Link>
                  <RetryRows retries={retriesOf(w.id)} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function ScoreChart({ tests }: { tests: TestResult[] }) {
  if (tests.length === 0) return <p className="text-sm text-muted">ยังไม่มีผลสอบ</p>;
  const W = 640;
  const H = 220;
  const pad = { l: 36, r: 16, t: 12, b: 28 };
  const x = (i: number) => pad.l + (tests.length === 1 ? (W - pad.l - pad.r) / 2 : (i / (tests.length - 1)) * (W - pad.l - pad.r));
  const y = (s: number) => pad.t + (1 - s / 6) * (H - pad.t - pad.b);
  const pts = tests.map((t, i) => [x(i), y(t.overall.score)] as const);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Overall CEFR score per test">
      {LEVELS.map((l, i) => (
        <g key={l}>
          <line x1={pad.l} x2={W - pad.r} y1={y(i + 1)} y2={y(i + 1)} stroke="#e8e4da" strokeWidth={1} />
          <text x={pad.l - 8} y={y(i + 1) + 4} textAnchor="end" fontSize={11} fill="#6b6880">
            {l}
          </text>
        </g>
      ))}
      <polyline
        points={pts.map((p) => p.join(",")).join(" ")}
        fill="none"
        stroke="#4338ca"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {tests.map((t, i) => (
        <g key={t.id}>
          <circle cx={pts[i][0]} cy={pts[i][1]} r={14} fill="transparent">
            <title>
              {`${t.date}: ${scoreToLevel(t.overall.score)} (${t.overall.score.toFixed(1)}) · IELTS ≈ ${t.ielts.overall.toFixed(1)}`}
            </title>
          </circle>
          <circle cx={pts[i][0]} cy={pts[i][1]} r={5} fill="#4338ca" stroke="#fff" strokeWidth={2} pointerEvents="none" />
          <text x={pts[i][0]} y={H - 8} textAnchor="middle" fontSize={11} fill="#6b6880">
            {shortDate(t.date)}
          </text>
        </g>
      ))}
      {tests.length > 0 && (
        <text
          x={pts[pts.length - 1][0]}
          y={pts[pts.length - 1][1] - 12}
          textAnchor="middle"
          fontSize={12}
          fontWeight={600}
          fill="#1c1a33"
        >
          {tests[tests.length - 1].overall.score.toFixed(1)}
        </text>
      )}
    </svg>
  );
}

const GATE_STATUS: Record<GateAttempt["status"], { th: string; cls: string }> = {
  passed: { th: "ผ่าน", cls: "text-good" },
  failed: { th: "ยังไม่ผ่าน", cls: "text-bad" },
  "pending-ai": { th: "รอ AI ตรวจ", cls: "text-muted" },
};

function GateRows({ gates }: { gates: GateAttempt[] }) {
  if (gates.length === 0) return <p className="text-sm text-muted">ยังไม่มีผลสอบด่าน</p>;
  return (
    <ul className="divide-y divide-line">
      {gates.map((g) => (
        <li key={g.id}>
          <Link href={`/roadmap/gate/${g.id}`} className="flex items-center gap-3 py-2 text-sm hover:text-brand">
            <span>🏁</span>
            <span className="w-16 text-muted">{shortDate(g.date)}</span>
            <span className="flex-1">ด่าน {g.stage}</span>
            <span className={`text-xs font-semibold ${GATE_STATUS[g.status].cls}`}>{GATE_STATUS[g.status].th}</span>
            <span className="w-10 text-right text-xs tabular-nums">{g.overall === null ? "–" : `${Math.round(g.overall * 100)}%`}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function RetryRows({ retries }: { retries: WorkEntry[] }) {
  if (retries.length === 0) return null;
  return (
    <ul className="mb-2 ml-8 space-y-1 border-l border-line pl-3">
      {retries.map((r) => (
        <li key={r.id}>
          <Link href={`/work/${r.id}`} className="flex items-center gap-3 text-xs text-muted hover:text-brand">
            <span>🔁 ฝึกซ้ำ</span>
            <span>{shortDate(r.date)}</span>
            {r.feedback && <span className="tabular-nums">คะแนน {r.feedback.score.toFixed(1)}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
