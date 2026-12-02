import Link from "next/link";
import { LevelBadge, SkillLadder } from "@/components/Level";
import { getDay, getProfile, getRoadmap, getTest, listDays } from "@/lib/store";
import { addDays, formatThaiDate, today } from "@/lib/date";
import { dayPlan, KIND_META, REASSESS_DAYS, weakestSkill } from "@/lib/plan";
import { currentUnit } from "@/lib/roadmap";
import { stageInfo, unitsFor } from "@/content/roadmap";
import { LEVEL_INFO, nextLevel, scoreToLevel, SKILL_INFO } from "@/lib/cefr";
import type { DayLog } from "@/lib/types";

export default async function TodayPage() {
  const profile = await getProfile();
  if (!profile) return <Welcome />;

  const date = today();
  const [rm, log, days, test] = await Promise.all([getRoadmap(), getDay(date), listDays(), getTest(profile.lastTestId)]);
  const plan = dayPlan(profile, date, rm);
  const roadmapOn = !!rm && unitsFor(rm.stage).length > 0;
  const stage = rm ? stageInfo(rm.stage) : undefined;
  const unit = rm ? currentUnit(rm) : null;

  const overall = Object.values(profile.skills).reduce((a, b) => a + b, 0) / 5;
  const level = scoreToLevel(overall);
  const target = nextLevel(level);
  const tasks = plan?.tasks ?? [];
  const doneCount = tasks.filter((t) => log.done[t.id]).length;
  const minutes = tasks.reduce((a, t) => a + t.minutes, 0);
  const streak = computeStreak(days, date);
  const weak = weakestSkill(profile);

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow">{formatThaiDate(date)}</div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            {plan && roadmapOn && stage ? (
              <>
                ด่าน {stage.n} · {stage.th}
                <span className="ml-2 text-base font-medium text-muted">({stage.levels})</span>
              </>
            ) : plan ? (
              <>
                สัปดาห์ {plan.week} · วันที่ {plan.dayOfWeek}
                <span className="ml-2 text-base font-medium text-muted">(รอบที่ {profile.cycle})</span>
              </>
            ) : (
              "แผนเริ่มพรุ่งนี้"
            )}
          </h1>
        </div>
        <div className="flex gap-3">
          <Stat label="Streak" value={`${streak} 🔥`} />
          <Stat label="IELTS (est.)" value={test ? test.ielts.overall.toFixed(1) : "–"} />
          <Stat label="CEFR" value={<LevelBadge level={level} />} />
        </div>
      </section>

      <section className="card">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">สิ่งที่ต้องทำวันนี้</h2>
          <span className="text-sm text-muted">
            เสร็จ {doneCount}/{tasks.length} · ประมาณ {minutes} นาที
          </span>
        </div>
        {tasks.length === 0 ? (
          <p className="text-sm text-muted">แผนรอบใหม่จะเริ่มในวันที่ {formatThaiDate(profile.planStart)}</p>
        ) : (
          <ul className="divide-y divide-line">
            {tasks.map((t) => {
              const done = log.done[t.id];
              return (
                <li key={t.id}>
                  <Link href={t.href} className="group flex items-center gap-4 py-3">
                    <span
                      className={`grid size-9 shrink-0 place-items-center rounded-xl text-lg ${
                        done ? "bg-good-soft" : "bg-paper"
                      }`}
                    >
                      {done ? "✓" : KIND_META[t.kind].icon}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2 text-xs text-muted">
                        <span className="font-semibold tracking-wide uppercase">{KIND_META[t.kind].label}</span>
                        <LevelBadge level={t.level} size="sm" />
                        {t.focus && <span className="rounded bg-accent-soft px-1.5 text-accent">จุดอ่อน</span>}
                        <span>{t.minutes} นาที</span>
                      </span>
                      <span className={`mt-0.5 block font-medium ${done ? "text-muted line-through" : ""}`}>
                        {t.title}
                      </span>
                      <span className="block text-sm text-muted">{t.th}</span>
                    </span>
                    <span className="text-muted transition group-hover:translate-x-0.5 group-hover:text-brand">→</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">ระดับปัจจุบัน</h2>
            <span className="text-xs text-muted">
              เป้าหมายรอบนี้ <LevelBadge level={target} size="sm" />
            </span>
          </div>
          <SkillLadder scores={profile.skills} target={target} />
        </div>
        <div className="card space-y-3">
          <h2 className="text-lg font-semibold">โฟกัสของคุณ</h2>
          {roadmapOn && stage && (
            <p className="text-sm">
              ด่าน {stage.n}: <b>{stage.th}</b>.{" "}
              {unit ? (
                <>
                  หน่วยตอนนี้ <b>{unit.title}</b>: {unit.canDo}
                </>
              ) : (
                "ผ่านทุกหน่วยในด่านนี้แล้ว ถึงเวลาสอบด่าน"
              )}
            </p>
          )}
          <p className="text-sm">
            ตอนนี้คุณอยู่ระดับ <b>{level}</b> ({LEVEL_INFO[level].th}): {LEVEL_INFO[level].can}
          </p>
          {!roadmapOn && (
            <p className="text-sm">
              ทักษะที่อ่อนที่สุดคือ <b>{SKILL_INFO[weak].th}</b>{" "}
              {weak === "listening"
                ? "ฝึก Listening Ladder ทุกวัน แล้วการฟังจะค่อย ๆ ขยับขึ้นทีละขั้น"
                : "ระบบเพิ่มแบบฝึกพิเศษให้ในวันที่ 2 และ 4 ของทุกสัปดาห์"}
            </p>
          )}
          <p className="text-sm text-muted">
            สอบวัดระดับครั้งถัดไป: {formatThaiDate(addDays(profile.planStart, roadmapOn ? REASSESS_DAYS : 26))}
          </p>
          <Link href="/plan" className="btn-ghost w-full">
            {roadmapOn ? "ดู Roadmap" : "ดูแผน 4 สัปดาห์"}
          </Link>
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-line bg-white px-3 py-2 text-center">
      <div className="text-[10px] font-semibold tracking-wider text-muted uppercase">{label}</div>
      <div className="text-lg font-bold tabular-nums">{value}</div>
    </div>
  );
}

function computeStreak(days: DayLog[], date: string): number {
  const active = new Set(days.filter((d) => Object.keys(d.done).length > 0).map((d) => d.date));
  let streak = 0;
  let cursor = active.has(date) ? date : addDays(date, -1);
  while (active.has(cursor)) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

function Welcome() {
  return (
    <div className="mx-auto max-w-2xl space-y-6 py-6">
      <div>
        <div className="eyebrow">ยินดีต้อนรับสู่ LexiLadder</div>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">เริ่มจากวัดระดับภาษาอังกฤษของคุณก่อน</h1>
        <p className="mt-3 text-muted">
          แบบทดสอบนี้วัด 5 ทักษะตามกรอบ CEFR (A1–C2) แล้วแปลงเป็นคะแนน IELTS โดยประมาณ
          จากนั้นระบบจะจัดแผนเรียนรายวัน 4 สัปดาห์ที่เหมาะกับระดับของคุณ
        </p>
      </div>
      <div className="card">
        <ol className="space-y-3 text-sm">
          {[
            ["📐", "Grammar & Vocabulary", "24 ข้อ ไล่จากง่ายไปยาก", "~12 นาที"],
            ["📖", "Reading", "6 บทอ่าน A1–C2", "~12 นาที"],
            ["🎧", "Listening", "6 คลิปเสียง (เปิดลำโพง/หูฟัง)", "~10 นาที"],
            ["✍️", "Writing", "เขียน 80–200 คำ", "~10 นาที"],
            ["🗣️", "Speaking", "พูด 1–2 นาที + ประเมินตนเอง", "~5 นาที"],
          ].map(([icon, title, desc, time]) => (
            <li key={title} className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-xl bg-paper text-lg">{icon}</span>
              <span className="flex-1">
                <b>{title}</b> <span className="text-muted">— {desc}</span>
              </span>
              <span className="text-muted">{time}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="rounded-xl bg-accent-soft p-4 text-sm">
        <b>เคล็ดลับ:</b> ถ้าไม่รู้คำตอบ ให้เลือก “I don&apos;t know” แทนการเดา ผลจะได้ตรงกับระดับจริง และแผนเรียนจะไม่ยากหรือง่ายเกินไป
      </div>
      <Link href="/test" className="btn-primary w-full py-3 text-base">
        เริ่มแบบทดสอบวัดระดับ (~50 นาที)
      </Link>
    </div>
  );
}
