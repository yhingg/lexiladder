"use client";

import { useState, useTransition } from "react";
import { addWords, completeTask, gradeWord } from "@/app/actions";
import { LevelBadge } from "@/components/Level";
import { SpeakButton } from "@/components/SpeakButton";
import type { Level } from "@/lib/cefr";

export interface Card {
  id: string;
  word: string;
  pos: string;
  th: string;
  example: string;
  level?: Level;
  box: number;
}

export function VocabTrainer({
  date,
  newWords,
  due,
  alreadyDone,
}: {
  date: string;
  newWords: Card[];
  due: Card[];
  alreadyDone: boolean;
}) {
  const [learnQueue, setLearnQueue] = useState(newWords);
  const [reviewQueue, setReviewQueue] = useState(due);
  const [revealed, setRevealed] = useState(false);
  const [done, setDone] = useState(alreadyDone);
  const [, start] = useTransition();

  const finishIfEmpty = (learnLeft: number, reviewLeft: number) => {
    if (!done && learnLeft === 0 && reviewLeft === 0) {
      setDone(true);
      start(() => completeTask(date, "vocab"));
    }
  };

  const handleNew = (card: Card, result: "known" | "learn") => {
    const rest = learnQueue.filter((c) => c.id !== card.id);
    setLearnQueue(rest);
    start(() => gradeWord(card.id, result));
    finishIfEmpty(rest.length, reviewQueue.length);
  };

  const handleReview = (card: Card, result: "remembered" | "forgot") => {
    const rest = reviewQueue.slice(1);
    setReviewQueue(rest);
    setRevealed(false);
    start(() => gradeWord(card.id, result));
    finishIfEmpty(learnQueue.length, rest.length);
  };

  const current = reviewQueue[0];

  return (
    <div className="space-y-6">
      {done && (
        <div className="rounded-xl bg-good-soft p-4 text-sm font-medium text-good">✓ งานคำศัพท์วันนี้เสร็จแล้ว</div>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">
          คำใหม่วันนี้ <span className="text-sm font-normal text-muted">({learnQueue.length})</span>
        </h2>
        {learnQueue.length === 0 ? (
          <p className="text-sm text-muted">ไม่มีคำใหม่เหลือสำหรับวันนี้</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {learnQueue.map((c) => (
              <NewWordCard key={c.id} card={c} onResult={(r) => handleNew(c, r)} />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">
          ทบทวน <span className="text-sm font-normal text-muted">({reviewQueue.length} คำถึงกำหนด)</span>
        </h2>
        {current ? (
          <div className="card text-center">
            <div className="mb-1 flex items-center justify-center gap-2">
              {current.level && <LevelBadge level={current.level} size="sm" />}
              <span className="text-xs text-muted">กล่อง {current.box + 1}/6</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <span className="text-3xl font-bold">{current.word}</span>
              <SpeakButton text={current.word} />
            </div>
            {current.pos && <div className="text-sm text-muted">{current.pos}</div>}
            {revealed ? (
              <div className="mt-4 space-y-2">
                <div className="text-xl font-semibold text-brand">{current.th}</div>
                {current.example && (
                  <div className="flex items-center justify-center gap-1 text-sm text-muted italic">
                    {current.example}
                    <SpeakButton text={current.example} />
                  </div>
                )}
                <div className="flex justify-center gap-3 pt-3">
                  <button className="btn-ghost" onClick={() => handleReview(current, "forgot")}>
                    ✗ จำไม่ได้
                  </button>
                  <button className="btn-primary" onClick={() => handleReview(current, "remembered")}>
                    ✓ จำได้
                  </button>
                </div>
              </div>
            ) : (
              <button className="btn-ghost mt-5" onClick={() => setRevealed(true)}>
                นึกความหมายในใจ แล้วกดดูคำตอบ
              </button>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted">ไม่มีคำที่ต้องทบทวนตอนนี้</p>
        )}
      </section>

      <AddWords />

      {!done && learnQueue.length + reviewQueue.length === 0 && (
        <button
          className="btn-primary w-full"
          onClick={() => {
            setDone(true);
            start(() => completeTask(date, "vocab"));
          }}
        >
          ทำเครื่องหมายว่าเสร็จ
        </button>
      )}
      {!done && learnQueue.length + reviewQueue.length > 0 && (
        <p className="text-center text-xs text-muted">งานคำศัพท์จะถูกบันทึกว่าเสร็จเมื่อทำครบทุกคำ</p>
      )}
    </div>
  );
}

function NewWordCard({ card, onResult }: { card: Card; onResult: (r: "known" | "learn") => void }) {
  return (
    <div className="card space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-xl font-bold">{card.word}</span>
        <SpeakButton text={card.word} />
        <span className="text-xs text-muted">{card.pos}</span>
        {card.level && (
          <span className="ml-auto">
            <LevelBadge level={card.level} size="sm" />
          </span>
        )}
      </div>
      <div className="font-medium text-brand">{card.th}</div>
      <div className="flex items-start gap-1 text-sm text-muted italic">
        <span>{card.example}</span>
        <SpeakButton text={card.example} />
      </div>
      <div className="flex gap-2 pt-1">
        <button className="btn-ghost flex-1 py-1.5 text-xs" onClick={() => onResult("known")}>
          รู้อยู่แล้ว
        </button>
        <button className="btn-primary flex-1 py-1.5 text-xs" onClick={() => onResult("learn")}>
          เพิ่มเข้าทบทวน
        </button>
      </div>
    </div>
  );
}

function AddWords() {
  const [word, setWord] = useState("");
  const [th, setTh] = useState("");
  const [example, setExample] = useState("");
  const [pending, start] = useTransition();
  const [added, setAdded] = useState<string[]>([]);

  return (
    <details className="card">
      <summary className="cursor-pointer font-semibold">+ เพิ่มคำศัพท์ของตัวเอง</summary>
      <form
        className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr]"
        onSubmit={(e) => {
          e.preventDefault();
          if (!word.trim()) return;
          start(async () => {
            await addWords([{ word, th, example }]);
            setAdded((a) => [...a, word]);
            setWord("");
            setTh("");
            setExample("");
          });
        }}
      >
        <input className="input" placeholder="word / phrase" value={word} onChange={(e) => setWord(e.target.value)} />
        <input className="input" placeholder="ความหมาย" value={th} onChange={(e) => setTh(e.target.value)} />
        <input
          className="input sm:col-span-2"
          placeholder="example sentence (optional)"
          value={example}
          onChange={(e) => setExample(e.target.value)}
        />
        <button className="btn-primary sm:col-span-2" disabled={pending || !word.trim()}>
          บันทึก (เริ่มทบทวนพรุ่งนี้)
        </button>
        {added.length > 0 && <p className="text-sm text-good sm:col-span-2">เพิ่มแล้ว: {added.join(", ")}</p>}
      </form>
    </details>
  );
}
