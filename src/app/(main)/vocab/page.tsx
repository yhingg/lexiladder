import Link from "next/link";
import { getCustomWords, getDay, getProfile, getRoadmap, getSrs } from "@/lib/store";
import { isDate, today } from "@/lib/date";
import { cyclePosition, newWordsFor, skillLevels, unitNewWords } from "@/lib/plan";
import { currentUnit } from "@/lib/roadmap";
import { findUnitWord, unitsFor } from "@/content/roadmap";
import { findWord } from "@/content/vocab";
import { VocabTrainer, type Card } from "./VocabTrainer";

export default async function VocabPage({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  const { d } = await searchParams;
  const date = isDate(d) ? d : today();
  const [profile, srs, custom, log, rm] = await Promise.all([
    getProfile(),
    getSrs(),
    getCustomWords(),
    getDay(date),
    getRoadmap(),
  ]);

  // While the roadmap stage has content, new words come from the current unit instead of the CEFR list.
  const pos = profile ? cyclePosition(profile, date) : null;
  const newWords =
    rm && unitsFor(rm.stage).length
      ? currentUnit(rm)
        ? unitNewWords(rm, srs)
        : []
      : profile && pos
        ? newWordsFor(skillLevels(profile).use, pos.week, pos.dayOfWeek).filter((w) => !srs[w.id])
        : [];

  const customById = new Map(custom.map((c) => [`c:${c.id}`, c]));
  const due: Card[] = Object.values(srs)
    .filter((c) => c.due <= date)
    .sort((a, b) => a.due.localeCompare(b.due))
    .slice(0, 40)
    .flatMap((c): Card[] => {
      if (c.id.startsWith("c:")) {
        const w = customById.get(c.id);
        return w ? [{ id: c.id, word: w.word, pos: "", th: w.th, example: w.example, box: c.box }] : [];
      }
      if (c.id.startsWith("u:")) {
        const u = findUnitWord(c.id);
        return u ? [{ id: c.id, word: u.word, pos: u.pos, th: u.th, example: u.example, box: c.box }] : [];
      }
      const w = findWord(c.id);
      return w ? [{ id: w.id, word: w.word, pos: w.pos, th: w.th, example: w.example, level: w.level, box: c.box }] : [];
    });

  const total = Object.keys(srs).length;
  const mastered = Object.values(srs).filter((c) => c.box >= 4).length;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/" className="text-sm text-muted hover:text-ink">
        ← วันนี้
      </Link>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow">Vocabulary · Spaced repetition</div>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">คำศัพท์</h1>
        </div>
        <div className="flex gap-3 text-center text-sm">
          <div className="rounded-xl border border-line bg-white px-3 py-2">
            <div className="text-lg font-bold tabular-nums">{total}</div>
            <div className="text-[11px] text-muted">คำในคลัง</div>
          </div>
          <div className="rounded-xl border border-line bg-white px-3 py-2">
            <div className="text-lg font-bold text-good tabular-nums">{mastered}</div>
            <div className="text-[11px] text-muted">จำได้แม่น</div>
          </div>
        </div>
      </div>
      <VocabTrainer date={date} newWords={newWords.map((w) => ({ ...w, box: 0 }))} due={due} alreadyDone={!!log.done.vocab} />
    </div>
  );
}
