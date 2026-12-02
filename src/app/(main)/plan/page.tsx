import Link from "next/link";
import { redirect } from "next/navigation";
import { LevelBadge } from "@/components/Level";
import { getProfile, listDays } from "@/lib/store";
import { cycleDates, dayPlan, KIND_META, NEW_WORDS_PER_DAY, skillLevels, weekGrammar } from "@/lib/plan";
import { nextLevel, scoreToLevel, SKILL_INFO, SKILLS } from "@/lib/cefr";
import { shortDate, today } from "@/lib/date";
import { restartCycleToday } from "@/app/actions";

export default async function PlanPage() {
  const profile = await getProfile();
  if (!profile) redirect("/");
  const days = await listDays();
  const doneMap = new Map(days.map((d) => [d.date, d.done]));
  const lv = skillLevels(profile);
  const overall = scoreToLevel(Object.values(profile.skills).reduce((a, b) => a + b, 0) / 5);
  const dates = cycleDates(profile);
  const now = today();

  return (
    <div className="space-y-6">
      <div>
        <div className="eyebrow">รอบที่ {profile.cycle} · 4 สัปดาห์</div>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">
          แผนการเรียน <LevelBadge level={overall} /> → <LevelBadge level={nextLevel(overall)} />
        </h1>
      </div>

      <section className="card space-y-3 text-sm leading-relaxed">
        <h2 className="text-lg font-semibold">หลักการของแผนนี้</h2>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <b>i+1</b>: แต่ละทักษะฝึกที่ระดับสูงกว่าระดับปัจจุบัน 1 ขั้น ซึ่งยากพอให้พัฒนา แต่ไม่ยากจนท้อ
          </li>
          <li>
            <b>Little and often</b>: วันละ 35–50 นาที 6 วันต่อสัปดาห์ ดีกว่าเรียนรวดเดียวสัปดาห์ละครั้ง
          </li>
          <li>
            <b>Spaced repetition</b>: คำใหม่วันละ {NEW_WORDS_PER_DAY} คำ ทบทวนตามรอบ 1-2-4-7-15-30 วัน
          </li>
          <li>
            <b>วัดผลต่อเนื่อง</b>: แบบทดสอบทุกวันที่ 6 ของสัปดาห์ และสอบวัดระดับ CEFR/IELTS ทุก 4 สัปดาห์ แล้วระบบปรับแผนอัตโนมัติ
          </li>
          <li>
            <b>เน้นจุดอ่อน</b>: วันที่ 2 และ 4 มีแบบฝึกเพิ่มสำหรับทักษะที่คะแนนต่ำที่สุด
          </li>
        </ul>
        <div className="flex flex-wrap gap-2 pt-2">
          {SKILLS.map((s) => (
            <span key={s} className="rounded-lg bg-paper px-2.5 py-1 text-xs">
              {SKILL_INFO[s].icon} {SKILL_INFO[s].th}: ฝึกที่ <LevelBadge level={lv[s]} size="sm" />
            </span>
          ))}
        </div>
      </section>

      {[1, 2, 3, 4].map((week) => {
        const [g1, g2] = weekGrammar(lv.use, week);
        return (
          <section key={week} className="card">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-lg font-semibold">สัปดาห์ที่ {week}</h2>
              <span className="text-sm text-muted">
                Grammar: {g1.title} · {g2.title}
              </span>
            </div>
            <div className="grid grid-cols-7 gap-2">
              {dates.slice((week - 1) * 7, week * 7).map((date) => {
                const plan = dayPlan(profile, date)!;
                const done = doneMap.get(date) ?? {};
                const complete = plan.tasks.every((t) => done[t.id]);
                const partial = plan.tasks.some((t) => done[t.id]);
                const isToday = date === now;
                const past = date < now;
                return (
                  <Link
                    key={date}
                    href={isToday ? "/" : "/plan"}
                    className={`rounded-xl border p-2 text-center text-xs transition ${
                      isToday ? "border-brand ring-2 ring-brand/20" : "border-line"
                    } ${complete ? "bg-good-soft" : partial ? "bg-accent-soft" : past ? "bg-bad-soft/50" : "bg-white"}`}
                  >
                    <div className="font-semibold">วัน {plan.dayOfWeek}</div>
                    <div className="text-[10px] text-muted">{shortDate(date)}</div>
                    <div className="mt-1 flex flex-wrap justify-center gap-0.5 text-sm leading-none">
                      {plan.tasks.map((t) => (
                        <span key={t.id} title={KIND_META[t.kind].label} className={done[t.id] ? "" : "opacity-40"}>
                          {KIND_META[t.kind].icon}
                        </span>
                      ))}
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}

      <section className="card flex flex-wrap items-center justify-between gap-3 text-sm">
        <span className="text-muted">ห่างหายไปนาน? เริ่มรอบนี้ใหม่จากวันนี้ (ระดับเดิม)</span>
        <form action={restartCycleToday}>
          <button className="btn-ghost">เริ่มรอบใหม่วันนี้</button>
        </form>
        <Link href="/test" className="btn-ghost">
          สอบวัดระดับใหม่ทั้งหมด
        </Link>
      </section>
    </div>
  );
}
