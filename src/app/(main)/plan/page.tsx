import Link from "next/link";
import { redirect } from "next/navigation";
import { LevelBadge } from "@/components/Level";
import { STAGES, unitsFor } from "@/content/roadmap";
import { levelProgress, SKILL_INFO, SKILLS } from "@/lib/cefr";
import { formatThaiDate, today } from "@/lib/date";
import { canTakeGate, currentUnit, earlierStageUnits, estimateNextStage, liveRemedialTasks, passedUnits, ROADMAP_DONE, unitUnlocked } from "@/lib/roadmap";
import { getAiUsage, getProfile, getRoadmap } from "@/lib/store";

export default async function RoadmapPage() {
  const [profile, rm] = await Promise.all([getProfile(), getRoadmap()]);
  if (!profile || !rm) redirect("/");
  const date = today();
  const aiCalls = await getAiUsage(date.slice(0, 7));

  const stage = STAGES.find((s) => s.n === rm.stage);
  const units = unitsFor(rm.stage);
  const cur = currentUnit(rm);
  const passed = passedUnits(rm);
  const passedHere = units.filter((u) => rm.units[u.id]?.passedAt).length;
  const estimate = estimateNextStage(rm, date);
  const gate = canTakeGate(rm, date);
  const lastGate = rm.gates.filter((g) => g.stage === rm.stage).at(-1);
  const earlier = earlierStageUnits(rm);
  const remedial = rm.remedial;
  const remTasks = remedial ? liveRemedialTasks(remedial) : [];
  const remDone = remTasks.filter((t) => remedial!.done.includes(t)).length;

  return (
    <div className="space-y-6">
      <div>
        <div className="eyebrow">Roadmap · PM สาย Data Center</div>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">
          {stage ? `ด่าน ${stage.n}: ${stage.th}` : "ผ่านครบทั้ง 6 ด่านแล้ว 🎉"}
        </h1>
        <p className="mt-2 text-sm text-muted">
          ด่านจะเปิดเมื่อสอบด่านผ่าน ไม่ใช่ตามเวลา ฝึกตามแผนรายวันในหน้า{" "}
          <Link href="/" className="text-brand underline">
            วันนี้
          </Link>{" "}
          แล้วความคืบหน้าจะขึ้นที่นี่
        </p>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {STAGES.map((s) => {
          const done = s.n < rm.stage;
          const now = s.n === rm.stage;
          return (
            <div key={s.n} className={`card space-y-2 ${now ? "border-brand ring-2 ring-brand/20" : done ? "bg-good-soft" : "opacity-80"}`}>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold tracking-wide text-muted uppercase">ด่าน {s.n} · {s.levels}</span>
                <span>{done ? "✓ ผ่านแล้ว" : now ? "ตอนนี้" : s.months}</span>
              </div>
              <h2 className="font-semibold">
                {s.th} <span className="text-sm font-normal text-muted">· {s.theme}</span>
              </h2>
              <ul className="list-disc space-y-0.5 pl-5 text-sm text-muted">
                {s.canDo.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>

      {rm.stage < ROADMAP_DONE && (
        <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="card space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">หน่วยในด่าน {rm.stage}</h2>
              {units.length > 0 && (
                <span className="text-sm text-muted">
                  ผ่านแล้ว {passedHere}/{units.length} หน่วย
                </span>
              )}
            </div>
            {units.length === 0 ? (
              <p className="rounded-xl bg-accent-soft p-4 text-sm">
                เนื้อหาด่านนี้กำลังเตรียม ระหว่างนี้แผนรายวันจะใช้แบบฝึกทั่วไปตามระดับของคุณไปก่อน ฝึกต่อได้ตามปกติ
              </p>
            ) : (
              <ol className="divide-y divide-line">
                {units.map((u) => {
                  const ok = !!rm.units[u.id]?.passedAt;
                  const open = unitUnlocked(rm, u.id);
                  const isCur = cur?.id === u.id;
                  const body = (
                    <span className="flex items-center gap-3 py-2.5">
                      <span
                        className={`grid size-8 shrink-0 place-items-center rounded-lg text-sm ${
                          ok ? "bg-good-soft text-good" : isCur ? "bg-brand text-white" : "bg-paper text-muted"
                        }`}
                      >
                        {ok ? "✓" : open ? u.n : "🔒"}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block font-medium ${open ? "" : "text-muted"}`}>{u.title}</span>
                        <span className="block text-sm text-muted">{u.th}</span>
                      </span>
                      {isCur && <span className="rounded bg-brand-soft px-2 py-0.5 text-xs text-brand">ทำอยู่</span>}
                    </span>
                  );
                  return (
                    <li key={u.id}>
                      {open ? (
                        <Link href={`/roadmap/unit/${u.id}?d=${date}`} className="block hover:bg-paper">
                          {body}
                        </Link>
                      ) : (
                        body
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
          </div>

          <div className="space-y-6">
            <div className="card space-y-3">
              <h2 className="text-lg font-semibold">สอบด่าน {rm.stage}</h2>
              {gate.ok ? (
                <>
                  <p className="text-sm">ผ่านครบทุกหน่วยแล้ว พร้อมสอบด่าน (ประมาณ 50 นาที)</p>
                  <Link href={`/roadmap/gate?d=${date}`} className="btn-primary w-full">
                    🏁 เริ่มสอบด่าน
                  </Link>
                </>
              ) : gate.reason === "units" ? (
                <p className="text-sm text-muted">
                  ผ่านแบบทดสอบท้ายหน่วยให้ครบทุกหน่วยก่อน (เหลืออีก {units.length - passedHere} หน่วย)
                </p>
              ) : gate.reason === "pending" && lastGate ? (
                <>
                  <p className="text-sm">ผลสอบครั้งล่าสุดรอ AI ตรวจงานเขียนและพูดอยู่</p>
                  <Link href={`/roadmap/gate/${lastGate.id}`} className="btn-ghost w-full">
                    ดูผลสอบ / ตรวจอีกครั้ง
                  </Link>
                </>
              ) : gate.reason === "remedial" && remedial ? (
                <p className="text-sm">
                  ทำบทซ่อมให้ครบ ({remDone}/{remTasks.length}) แล้วสอบใหม่ได้ตั้งแต่ {formatThaiDate(remedial.until)}
                </p>
              ) : (
                <p className="text-sm text-muted">ข้อสอบของด่านนี้กำลังเตรียม</p>
              )}
              {remedial && (
                <div className="rounded-xl bg-accent-soft p-3 text-sm">
                  <div className="mb-1 font-semibold">🛠️ บทซ่อม (ถึง {formatThaiDate(remedial.until)})</div>
                  <div className="h-2 overflow-hidden rounded-full bg-white">
                    <div
                      className="h-full bg-accent"
                      style={{ width: `${remTasks.length ? (remDone / remTasks.length) * 100 : 100}%` }}
                    />
                  </div>
                  <div className="mt-1 text-xs text-muted">
                    ทำแล้ว {remDone}/{remTasks.length} งาน · งานถัดไปอยู่ในหน้าวันนี้
                  </div>
                </div>
              )}
              <p className="text-xs text-muted">
                คาดว่าจะพร้อมสอบด่านนี้:{" "}
                {estimate ? `ประมาณ ${formatThaiDate(estimate)} (คำนวณจากความเร็วจริงของคุณ)` : (stage?.months ?? "–")}
              </p>
            </div>

            <div className="card space-y-2">
              <h2 className="text-lg font-semibold">ตอนนี้ทำได้แล้ว</h2>
              {passed.length ? (
                <ul className="space-y-1.5 text-sm">
                  {passed.map((u) => (
                    <li key={u.id} className="flex gap-2">
                      <span className="text-good">✓</span>
                      {u.canDo}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted">ผ่านหน่วยแรกแล้วสิ่งที่ทำได้จะเริ่มขึ้นที่นี่</p>
              )}
            </div>
          </div>
        </section>
      )}

      {earlier.length > 0 && (
        <section className="card space-y-3">
          <h2 className="text-lg font-semibold">ด่านก่อนหน้า (ทวนได้ตลอด)</h2>
          <p className="text-sm text-muted">หน่วยของด่านที่ผ่านมาแล้วเปิดให้ทวนได้ทุกหน่วย ไม่มีผลกับด่านปัจจุบัน</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {earlier.map((u) => (
              <li key={u.id}>
                <Link href={`/roadmap/unit/${u.id}?d=${date}`} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-paper">
                  <span className={`grid size-8 shrink-0 place-items-center rounded-lg text-sm ${rm.units[u.id]?.passedAt ? "bg-good-soft text-good" : "bg-paper text-muted"}`}>
                    {rm.units[u.id]?.passedAt ? "✓" : u.n}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-medium">
                      ด่าน {u.stage} · {u.title}
                    </span>
                    <span className="block text-xs text-muted">{u.th}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="card space-y-3">
          <h2 className="text-lg font-semibold">ระดับแต่ละทักษะ (จากการสอบวัดระดับ)</h2>
          <ul className="space-y-3">
            {SKILLS.map((s) => {
              const lp = levelProgress(profile.skills[s]);
              return (
                <li key={s} className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="w-40">
                      {SKILL_INFO[s].icon} {SKILL_INFO[s].th}
                    </span>
                    <LevelBadge level={lp.level} size="sm" />
                    <span className="text-muted">
                      {lp.next ? `ไปทาง ${lp.next} แล้ว ${Math.round(lp.pct * 100)}%` : "ระดับสูงสุด"}
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-paper">
                    <div className="h-full bg-brand" style={{ width: `${Math.round(lp.pct * 100)}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="text-xs text-muted">สอบวัดระดับทุกประมาณ 3 เดือน ใช้ดูภาพรวม ไม่มีผลกับการขึ้นด่าน</p>
        </div>
        <div className="card space-y-2 text-sm">
          <h2 className="text-lg font-semibold">การใช้ AI เดือนนี้</h2>
          <div className="text-3xl font-bold tabular-nums">{aiCalls} ครั้ง</div>
          <p className="text-muted">
            นับทุกครั้งที่ส่งงานเขียน งานพูด หรือข้อสอบด่านให้ AI ตรวจ แนะนำให้ตั้ง spend limit ใน Claude Console
            เพื่อกันค่าใช้จ่ายเกินงบ
          </p>
        </div>
      </section>
    </div>
  );
}
