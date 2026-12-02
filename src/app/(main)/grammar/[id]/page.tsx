import Link from "next/link";
import { notFound } from "next/navigation";
import { findGrammar } from "@/content/grammar";
import { LevelBadge } from "@/components/Level";
import { QuizRunner } from "@/components/QuizRunner";
import { SpeakButton } from "@/components/SpeakButton";
import { isDate, today } from "@/lib/date";
import { toClient } from "@/lib/quiz";

export default async function GrammarPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ d?: string }>;
}) {
  const [{ id }, { d }] = await Promise.all([params, searchParams]);
  const topic = findGrammar(id);
  if (!topic) notFound();
  const date = isDate(d) ? d : today();

  const questions = topic.ex.map((c, i) => toClient(`g:${topic.id}#${i}`, c, date));

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/" className="text-sm text-muted hover:text-ink">
        ← วันนี้
      </Link>
      <div>
        <div className="flex items-center gap-2">
          <span className="eyebrow">Grammar</span>
          <LevelBadge level={topic.level} size="sm" />
        </div>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">{topic.title}</h1>
      </div>

      <section className="card space-y-4">
        <p className="leading-relaxed">{topic.th}</p>
        <div className="space-y-2">
          {topic.examples.map((e) => (
            <div key={e} className="flex items-center gap-2 rounded-xl bg-brand-soft px-4 py-2.5">
              <span className="flex-1 font-medium">{e}</span>
              <SpeakButton text={e.replace(/^"|"$/g, "")} />
            </div>
          ))}
        </div>
        <p className="text-sm text-muted">
          💡 ลองแต่งประโยคของตัวเอง 3 ประโยคด้วยโครงสร้างนี้ แล้วพูดออกเสียงก่อนทำแบบฝึกหัด
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">แบบฝึกหัด</h2>
        <QuizRunner kind="grammar" source={`grammar:${topic.id}`} date={date} taskId={`grammar:${topic.id}`} questions={questions} />
      </section>
    </div>
  );
}
