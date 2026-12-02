import Link from "next/link";
import { notFound } from "next/navigation";
import { RESOURCES } from "@/content/resources";
import { LevelBadge } from "@/components/Level";
import { getProfile } from "@/lib/store";
import { skillLevels } from "@/lib/plan";
import { isDate, today } from "@/lib/date";
import { PracticeForm } from "./PracticeForm";

const COPY = {
  reading: {
    title: "Reading practice",
    th: "อ่านบทความ 1 เรื่องจากแหล่งด้านล่าง (ระดับของคุณ) แล้วกลับมาบันทึก",
    steps: [
      "อ่านรอบแรกเร็ว ๆ เพื่อจับใจความ (skimming) ไม่ต้องเปิดดิก",
      "อ่านรอบสองช้า ๆ ขีดเส้นใต้คำที่ไม่รู้ เดาความหมายจากบริบทก่อน",
      "สรุปเป็นภาษาอังกฤษ 2–3 ประโยค และเก็บคำใหม่ 3 คำ",
    ],
  },
  listening: {
    title: "Listening practice",
    th: "ฟังคลิป/พอดแคสต์ 1 ตอนจากแหล่งด้านล่าง แล้วกลับมาบันทึก",
    steps: [
      "ฟังรอบแรกโดยไม่เปิด subtitle/transcript จับใจความหลัก",
      "ฟังรอบสองพร้อม transcript สังเกตคำที่ฟังไม่ออก",
      "Shadowing: เลือก 2–3 ประโยค พูดตามพร้อมเสียงต้นฉบับ",
      "สรุปเป็นภาษาอังกฤษ 2–3 ประโยค และเก็บคำใหม่ 3 คำ",
    ],
  },
} as const;

export default async function PracticePage({
  params,
  searchParams,
}: {
  params: Promise<{ kind: string }>;
  searchParams: Promise<{ d?: string; t?: string }>;
}) {
  const [{ kind }, { d, t }] = await Promise.all([params, searchParams]);
  if (kind !== "reading" && kind !== "listening") notFound();
  const profile = await getProfile();
  const level = profile ? skillLevels(profile)[kind] : "B1";
  const date = isDate(d) ? d : today();
  const copy = COPY[kind];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/" className="text-sm text-muted hover:text-ink">
        ← วันนี้
      </Link>
      <div>
        <div className="flex items-center gap-2">
          <span className="eyebrow">{copy.title}</span>
          <LevelBadge level={level} size="sm" />
        </div>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">{copy.th}</h1>
      </div>

      <section className="card">
        <h2 className="mb-3 text-sm font-semibold">วิธีฝึก</h2>
        <ol className="list-decimal space-y-1.5 pl-5 text-sm">
          {copy.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        {RESOURCES[kind][level].map((r) => (
          <a
            key={r.url}
            href={r.url}
            target="_blank"
            rel="noopener noreferrer"
            className="card group transition hover:border-brand/40"
          >
            <div className="font-semibold group-hover:text-brand">{r.name} ↗</div>
            <div className="mt-1 text-sm text-muted">{r.note}</div>
          </a>
        ))}
      </section>

      <PracticeForm kind={kind} date={date} taskId={t?.endsWith(":focus") ? `${kind}:focus` : kind} />
    </div>
  );
}
