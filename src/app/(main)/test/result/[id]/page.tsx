import Link from "next/link";
import { notFound } from "next/navigation";
import { getTest } from "@/lib/store";
import { FeedbackView } from "@/components/FeedbackView";
import { RetryPanel } from "@/components/RetryPanel";
import { LevelBadge, SkillLadder } from "@/components/Level";
import { LEVEL_INFO, LEVELS, nextLevel, SKILL_INFO, SKILLS, type Skill } from "@/lib/cefr";
import { formatThaiDate } from "@/lib/date";

export default async function ResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = await getTest(id);
  if (!t) notFound();

  const scores = Object.fromEntries(SKILLS.map((s) => [s, t.skills[s].score])) as Record<Skill, number>;
  const level = t.overall.level;
  const target = nextLevel(level);

  return (
    <div className="space-y-6">
      <div>
        <div className="eyebrow">
          {t.kind === "placement" ? "ผลการสอบวัดระดับ" : "ผลการสอบประจำรอบ"} · {formatThaiDate(t.date)}
        </div>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">ผลประเมินของคุณ</h1>
      </div>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="card text-center">
          <div className="eyebrow">CEFR overall</div>
          <div className="mt-2">
            <LevelBadge level={level} size="lg" />
          </div>
          <div className="mt-1 text-sm text-muted">
            {LEVEL_INFO[level].name} · {LEVEL_INFO[level].th}
          </div>
        </div>
        <div className="card text-center">
          <div className="eyebrow">IELTS overall (est.)</div>
          <div className="mt-1 text-4xl font-bold tabular-nums">{t.ielts.overall.toFixed(1)}</div>
          <div className="mt-1 text-xs text-muted">
            L {t.ielts.listening} · R {t.ielts.reading} · W {t.ielts.writing} · S {t.ielts.speaking}
          </div>
        </div>
        <div className="card text-center">
          <div className="eyebrow">เป้าหมายรอบถัดไป</div>
          <div className="mt-2">
            <LevelBadge level={target} size="lg" />
          </div>
          <div className="mt-1 text-sm text-muted">ในอีก 4 สัปดาห์</div>
        </div>
      </section>

      <section className="card">
        <h2 className="mb-1 text-lg font-semibold">ระดับแยกตามทักษะ</h2>
        <p className="mb-5 text-sm text-muted">{LEVEL_INFO[level].can}</p>
        <SkillLadder scores={scores} target={target} />
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted">
                <th className="py-2 pr-3 font-semibold">ทักษะ</th>
                {LEVELS.map((l) => (
                  <th key={l} className="px-2 py-2 text-center font-semibold">
                    {l}
                  </th>
                ))}
                <th className="py-2 pl-3 text-right font-semibold">ที่มา</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {SKILLS.map((s) => (
                <tr key={s}>
                  <td className="py-2 pr-3">{SKILL_INFO[s].th}</td>
                  {LEVELS.map((l) => {
                    const v = t.skills[s].detail?.[l];
                    return (
                      <td key={l} className="px-2 py-2 text-center tabular-nums">
                        {v === undefined ? (
                          <span className="text-line">·</span>
                        ) : (
                          <span className={v >= 67 ? "text-good" : v >= 34 ? "text-accent" : "text-bad"}>{v}%</span>
                        )}
                      </td>
                    );
                  })}
                  <td className="py-2 pl-3 text-right text-xs text-muted">
                    {t.skills[s].source === "ai" ? "AI examiner" : t.skills[s].source === "self" ? "ประเมินตนเอง" : "แบบทดสอบ"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs text-muted">
          คะแนน IELTS คำนวณโดยประมาณจากความสอดคล้องระหว่าง CEFR กับ IELTS ใช้ติดตามความก้าวหน้า แทนผลสอบจริงไม่ได้
        </p>
      </section>

      {t.writing?.feedback && (
        <section className="card">
          <h2 className="mb-4 text-lg font-semibold">✍️ Writing feedback</h2>
          <FeedbackView fb={t.writing.feedback} />
        </section>
      )}
      {t.speaking && (
        <section className="card space-y-4">
          <h2 className="text-lg font-semibold">🗣️ Speaking feedback</h2>
          {t.speaking.feedback && <FeedbackView fb={t.speaking.feedback} />}
          {t.speaking.transcript.trim() && <RetryPanel src={`test:${t.id}`} />}
        </section>
      )}

      <div className="flex flex-wrap gap-3">
        <Link href="/" className="btn-primary">
          ไปที่แผนวันนี้ →
        </Link>
        <Link href="/plan" className="btn-ghost">
          ดูแผน 4 สัปดาห์
        </Link>
      </div>
    </div>
  );
}
