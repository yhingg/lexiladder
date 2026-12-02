import Link from "next/link";
import { findPrompt, writingFor } from "@/content/prompts";
import { LevelBadge } from "@/components/Level";
import { WorkEditor } from "@/components/WorkEditor";
import { AI_ENABLED } from "@/lib/ai";
import { isDate, today } from "@/lib/date";

export default async function WritePage({
  searchParams,
}: {
  searchParams: Promise<{ d?: string; p?: string; t?: string }>;
}) {
  const { d, p, t } = await searchParams;
  const prompt = (p && findPrompt(p)) || writingFor("B1")[0];
  const date = isDate(d) ? d : today();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/" className="text-sm text-muted hover:text-ink">
        ← วันนี้
      </Link>
      <div>
        <div className="flex items-center gap-2">
          <span className="eyebrow">Writing</span>
          <LevelBadge level={prompt.level} size="sm" />
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">{prompt.text}</h1>
        <p className="mt-1 text-muted">{prompt.th}</p>
      </div>
      <div className="rounded-xl bg-accent-soft p-4 text-sm">
        วางแผน 3 นาทีก่อนเขียน: จดไอเดียหลัก 2–3 ข้อ แล้วเขียนเองทั้งหมด ไม่ใช้ตัวแปลหรือ AI ช่วย
        เพราะผลประเมินจะใช้ปรับแผนเรียนของคุณ
      </div>
      <WorkEditor
        kind="writing"
        promptId={prompt.id}
        date={date}
        taskId={t === "writing:focus" ? "writing:focus" : "writing"}
        aiEnabled={AI_ENABLED}
        wordsHint={prompt.words}
      />
    </div>
  );
}
