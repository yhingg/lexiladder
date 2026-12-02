import Link from "next/link";
import { redirect } from "next/navigation";
import { stageInfo } from "@/content/roadmap";
import { formatThaiDate, isDate, today } from "@/lib/date";
import { newSeed } from "@/lib/quiz";
import { canTakeGate, currentUnit, liveRemedialTasks, pickGateForm, ROADMAP_DONE } from "@/lib/roadmap";
import { getRoadmap } from "@/lib/store";
import { GateRunner } from "./GateRunner";

// Server actions on this page wait for AI grading (two parallel calls, each capped at 120 s).
export const maxDuration = 300;

export default async function GatePage({ searchParams }: { searchParams: Promise<{ d?: string; a?: string }> }) {
  const sp = await searchParams;
  const date = isDate(sp.d) ? sp.d : today();
  const rm = await getRoadmap();
  if (!rm) {
    return (
      <Centered icon="📝" title="เริ่มจากแบบทดสอบวัดระดับก่อน" text="ระบบจะใช้ผลสอบเลือกด่านเริ่มต้นที่เหมาะกับคุณ">
        <Link href="/test" className="btn-primary">
          ไปทำแบบทดสอบ
        </Link>
      </Centered>
    );
  }

  // A submitted attempt id in the URL means the test is over: show its result instead of a new test.
  if (sp.a && rm.gates.some((g) => g.id === sp.a)) redirect(`/roadmap/gate/${sp.a}`);

  const can = canTakeGate(rm, date);
  if (!can.ok) {
    if (rm.stage >= ROADMAP_DONE) {
      return (
        <Centered icon="🏆" title="ผ่านครบทั้ง 6 ด่านแล้ว" text="ไม่มีด่านให้สอบเพิ่ม ฝึกทบทวนต่อได้ในหน้าวันนี้">
          <Link href="/plan" className="btn-primary">
            ดู Roadmap
          </Link>
        </Centered>
      );
    }
    if (can.reason === "units") {
      const cur = currentUnit(rm);
      return (
        <Centered icon="🔒" title="ยังสอบด่านไม่ได้" text="ผ่านแบบทดสอบท้ายหน่วยให้ครบทุกหน่วยในด่านนี้ก่อน แล้วปุ่มสอบด่านจะเปิดให้">
          <Link href={cur ? `/roadmap/unit/${cur.id}?d=${date}` : "/plan"} className="btn-primary">
            {cur ? `ไปหน่วย ${cur.n}: ${cur.title}` : "ดู Roadmap"}
          </Link>
        </Centered>
      );
    }
    if (can.reason === "pending") {
      const last = rm.gates.filter((g) => g.stage === rm.stage).at(-1)!;
      return (
        <Centered icon="⏳" title="ผลสอบครั้งล่าสุดยังรอ AI ตรวจ" text="ให้ AI ตรวจงานเขียนและพูดของครั้งนั้นให้เสร็จก่อน แล้วค่อยดูว่าต้องสอบใหม่ไหม">
          <Link href={`/roadmap/gate/${last.id}`} className="btn-primary">
            ดูผลสอบ / ตรวจอีกครั้ง
          </Link>
        </Centered>
      );
    }
    if (can.reason === "remedial" && rm.remedial) {
      const r = rm.remedial;
      const live = liveRemedialTasks(r);
      return (
        <Centered
          icon="🛠️"
          title="ทำบทซ่อมก่อนสอบใหม่"
          text={`ทำบทซ่อมแล้ว ${live.filter((t) => r.done.includes(t)).length}/${live.length} งาน · สอบใหม่ได้ตั้งแต่ ${formatThaiDate(r.until)} เมื่อทำครบ`}
        >
          <Link href="/" className="btn-primary">
            ไปทำบทซ่อมในหน้าวันนี้
          </Link>
        </Centered>
      );
    }
    return (
      <Centered icon="🧱" title="ข้อสอบของด่านนี้กำลังเตรียม" text="ระหว่างนี้ฝึกตามแผนรายวันไปก่อนได้เลย">
        <Link href="/plan" className="btn-primary">
          ดู Roadmap
        </Link>
      </Centered>
    );
  }

  const form = pickGateForm(rm)!;
  // The attempt id lives in the URL so a refresh keeps the same attempt (and its saved answers).
  if (!sp.a || !/^[a-z0-9]{4,16}$/.test(sp.a)) redirect(`/roadmap/gate?d=${date}&a=${newSeed()}`);
  const stage = stageInfo(rm.stage)!;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link href="/plan" className="text-sm text-muted hover:text-ink">
        ← Roadmap
      </Link>
      <div>
        <div className="eyebrow">🏁 สอบด่าน {stage.n}</div>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">{stage.th}</h1>
      </div>
      <GateRunner key={sp.a} form={form} attemptId={sp.a} date={date} rate={stage.rate} />
    </div>
  );
}

function Centered({ icon, title, text, children }: { icon: string; title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-xl space-y-4 py-10 text-center">
      <div className="text-4xl">{icon}</div>
      <h1 className="text-xl font-bold">{title}</h1>
      <p className="text-muted">{text}</p>
      {children}
    </div>
  );
}
