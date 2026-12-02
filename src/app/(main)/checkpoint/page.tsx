import Link from "next/link";
import { redirect } from "next/navigation";
import { QuizRunner, type QuizQuestion } from "@/components/QuizRunner";
import { getProfile } from "@/lib/store";
import { isDate, today } from "@/lib/date";
import { cyclePosition, skillLevels, weekGrammar, wordsForWeek } from "@/lib/plan";
import { getItem } from "@/lib/items";
import { pickN, shuffle } from "@/lib/quiz";

export default async function CheckpointPage({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  const { d } = await searchParams;
  const profile = await getProfile();
  if (!profile) redirect("/");
  const date = isDate(d) ? d : today();
  const pos = cyclePosition(profile, date);
  const week = pos?.week ?? 1;
  const level = skillLevels(profile).use;

  const grammarKeys = weekGrammar(level, week).flatMap((g) => g.ex.map((_, i) => `g:${g.id}#${i}`));
  const vocabKeys = pickN(wordsForWeek(level, week), 8, `${date}:cp`).map((w) => `v:${w.id}`);

  const questions: QuizQuestion[] = [...grammarKeys, ...vocabKeys].flatMap((key) => {
    const item = getItem(key);
    if (!item) return [];
    return [{ key, q: item.q, options: shuffle(item.options, `${date}:${key}`), context: key.startsWith("v:") ? item.context : undefined }];
  });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/" className="text-sm text-muted hover:text-ink">
        ← วันนี้
      </Link>
      <div>
        <div className="eyebrow">Week {week} checkpoint</div>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">แบบทดสอบประจำสัปดาห์</h1>
        <p className="mt-2 text-sm text-muted">
          ไวยากรณ์ 2 หัวข้อและคำศัพท์ที่เรียนในสัปดาห์นี้ เป้าหมายคือถูกอย่างน้อย 80%
        </p>
      </div>
      <QuizRunner kind="checkpoint" source="checkpoint" date={date} taskId="checkpoint" questions={questions} />
    </div>
  );
}
