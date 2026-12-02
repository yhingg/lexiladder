import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { findUnit, stageInfo, unitsFor } from "@/content/roadmap";
import { AI_ENABLED } from "@/lib/ai";
import { isDate, today } from "@/lib/date";
import { newSeed } from "@/lib/quiz";
import { buildFrameDrill, currentUnit, nextStep, stepUnlocked, UNIT_STEPS, unitUnlocked } from "@/lib/roadmap";
import { getRoadmap } from "@/lib/store";
import type { UnitStep } from "@/lib/types";
import { UnitSteps } from "./UnitSteps";

const STEP_LABEL: Record<UnitStep, string> = {
  listen: "ฟังให้คุ้นหู",
  shadow: "พูดตาม",
  frames: "ฝึกรูปประโยค",
  use: "ใช้จริง",
  quiz: "แบบทดสอบ",
};

export default async function UnitPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ step?: string; d?: string; r?: string; t?: string }>;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const unit = findUnit(id);
  if (!unit) notFound();
  const date = isDate(sp.d) ? sp.d : today();
  const taskId = sp.t && /^[a-z:]{1,20}$/.test(sp.t) ? sp.t : "unit";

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

  if (!unitUnlocked(rm, unit.id)) {
    const cur = currentUnit(rm);
    return (
      <Centered icon="🔒" title={`หน่วย ${unit.n} ยังไม่ปลดล็อก`} text="ผ่านแบบทดสอบของหน่วยก่อนหน้าก่อน แล้วหน่วยนี้จะเปิดให้อัตโนมัติ">
        <Link href={cur ? `/roadmap/unit/${cur.id}?d=${date}` : "/plan"} className="btn-primary">
          {cur ? `ไปหน่วย ${cur.n}: ${cur.title}` : "ดู Roadmap"}
        </Link>
      </Centered>
    );
  }

  const wanted = UNIT_STEPS.find((s) => s === sp.step);
  const step: UnitStep = wanted && stepUnlocked(rm, unit.id, wanted) ? wanted : (nextStep(rm, unit.id) ?? "listen");

  // The frame drill's seed lives in the URL so the drill survives the re-render after saving.
  let seed = "";
  if (step === "frames") {
    if (!sp.r || !/^[a-z0-9]{1,16}$/.test(sp.r)) {
      redirect(`/roadmap/unit/${unit.id}?step=frames&d=${date}&r=${newSeed()}${taskId !== "unit" ? `&t=${taskId}` : ""}`);
    }
    seed = sp.r;
  }

  const stage = stageInfo(unit.stage)!;
  const list = unitsFor(unit.stage);
  const next = list[list.findIndex((u) => u.id === unit.id) + 1];
  const progress = rm.units[unit.id];
  const q = (s: UnitStep) => `/roadmap/unit/${unit.id}?step=${s}&d=${date}${taskId !== "unit" ? `&t=${taskId}` : ""}`;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link href="/plan" className="text-sm text-muted hover:text-ink">
        ← Roadmap
      </Link>
      <div>
        <div className="eyebrow">
          ด่าน {stage.n} · หน่วย {unit.n}/{list.length}
          {progress?.passedAt && " · ผ่านแล้ว ✓"}
        </div>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">
          {unit.title} <span className="font-medium text-muted">· {unit.th}</span>
        </h1>
        <p className="mt-1 text-sm text-muted">เป้าหมาย: {unit.canDo}</p>
      </div>

      <ol className="flex flex-wrap gap-2 text-xs">
        {UNIT_STEPS.map((s, i) => {
          const open = stepUnlocked(rm, unit.id, s);
          const done = progress?.done.includes(s);
          const cls =
            s === step
              ? "bg-brand text-white"
              : done
                ? "bg-good-soft text-good"
                : open
                  ? "bg-white text-ink border border-line"
                  : "bg-paper text-muted opacity-60";
          const label = `${done ? "✓" : open ? i + 1 : "🔒"} ${STEP_LABEL[s]}`;
          return (
            <li key={s}>
              {open && s !== step ? (
                <Link href={q(s)} className={`block rounded-full px-3 py-1 font-semibold ${cls}`}>
                  {label}
                </Link>
              ) : (
                <span className={`block rounded-full px-3 py-1 font-semibold ${cls}`}>{label}</span>
              )}
            </li>
          );
        })}
      </ol>

      <UnitSteps
        key={`${step}:${seed}`}
        unit={unit}
        step={step}
        date={date}
        taskId={taskId}
        rate={stage.rate}
        seed={seed}
        drill={step === "frames" ? buildFrameDrill(unit, seed) : []}
        stepDone={!!progress?.done.includes(step)}
        aiEnabled={AI_ENABLED}
        nextUnit={next ? { id: next.id, n: next.n, title: next.title } : null}
      />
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
