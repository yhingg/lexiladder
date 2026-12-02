import Link from "next/link";
import { QuizRunner, type QuizQuestion } from "@/components/QuizRunner";
import { completeTask } from "@/app/actions";
import { getMistakes } from "@/lib/store";
import { isDate, today } from "@/lib/date";
import { getItem } from "@/lib/items";
import { shuffle } from "@/lib/quiz";

export default async function ReviewPage({ searchParams }: { searchParams: Promise<{ d?: string; t?: string }> }) {
  const { d, t } = await searchParams;
  const date = isDate(d) ? d : today();
  const taskId = t === "review:focus" ? "review:focus" : "review";
  const mistakes = (await getMistakes()).slice(-15).reverse();

  const questions: QuizQuestion[] = mistakes.flatMap((m) => {
    const item = getItem(m.key);
    if (!item) return [];
    return [{ key: m.key, q: item.q, options: shuffle(item.options, `${date}:${m.key}`), context: item.context }];
  });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/" className="text-sm text-muted hover:text-ink">
        ← วันนี้
      </Link>
      <div>
        <div className="eyebrow">Review</div>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">แก้ข้อที่เคยผิด</h1>
        <p className="mt-2 text-sm text-muted">
          ข้อที่ตอบถูกจะถูกนำออกจากรายการ ข้อที่ยังผิดจะกลับมาอีกในรอบหน้า อย่าลืมทบทวนคำศัพท์ในหน้า{" "}
          <Link href={`/vocab?d=${date}`} className="text-brand underline">
            คำศัพท์
          </Link>{" "}
          ด้วย
        </p>
      </div>
      {questions.length ? (
        <QuizRunner kind="review" source="review" date={date} taskId={taskId} questions={questions} />
      ) : (
        <div className="card space-y-4 text-center">
          <p>🎉 ไม่มีข้อผิดค้างอยู่ ยอดเยี่ยม!</p>
          <form
            action={async () => {
              "use server";
              await completeTask(date, taskId);
            }}
          >
            <button className="btn-primary">ทำเครื่องหมายว่าเสร็จ</button>
          </form>
        </div>
      )}
    </div>
  );
}
