import Link from "next/link";
import { findPrompt, speakingFor } from "@/content/prompts";
import { LevelBadge } from "@/components/Level";
import { WorkEditor } from "@/components/WorkEditor";
import { AI_ENABLED } from "@/lib/ai";
import { isDate, today } from "@/lib/date";

export default async function SpeakPage({
  searchParams,
}: {
  searchParams: Promise<{ d?: string; p?: string; t?: string }>;
}) {
  const { d, p, t } = await searchParams;
  const prompt = (p && findPrompt(p)) || speakingFor("B1")[0];
  const date = isDate(d) ? d : today();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/" className="text-sm text-muted hover:text-ink">
        ← วันนี้
      </Link>
      <div>
        <div className="flex items-center gap-2">
          <span className="eyebrow">Speaking</span>
          <LevelBadge level={prompt.level} size="sm" />
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">{prompt.text}</h1>
        <p className="mt-1 text-muted">{prompt.th}</p>
      </div>
      <div className="rounded-xl bg-brand-soft p-4 text-sm">
        เตรียมตัว 1 นาที (เหมือน IELTS Part 2) จดคีย์เวิร์ดได้ แล้วพูดต่อเนื่อง 1–2 นาที ไม่ต้องกลัวผิด
        ถ้าติดให้ใช้ “Well…”, “Let me think…” แทนการเงียบ
      </div>
      <WorkEditor
        kind="speaking"
        promptId={prompt.id}
        date={date}
        taskId={t === "speaking:focus" ? "speaking:focus" : "speaking"}
        aiEnabled={AI_ENABLED}
      />
    </div>
  );
}
