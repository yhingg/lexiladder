import "server-only";
import { LEVELS, type Level } from "./cefr";
import {
  LISTENING,
  LISTEN_RATE,
  READING,
  USE_ITEMS,
  type Passage,
} from "@/content/placement";
import { DONT_KNOW, parseCompact, pickN, toClient, type ClientQuestion } from "./quiz";

export interface ClientPassage {
  id: string;
  level: Level;
  title: string;
  text: string;
  rate?: number;
  questions: ClientQuestion[];
}

export interface ClientTest {
  seed: string;
  use: (ClientQuestion & { level: Level })[];
  reading: ClientPassage[];
  listening: ClientPassage[];
}

function pickPassage(pool: Passage[], level: Level, used: string[], seed: string): Passage {
  const options = pool.filter((p) => p.level === level);
  const fresh = options.filter((p) => !used.includes(p.id));
  return pickN(fresh.length ? fresh : options, 1, `${seed}:${level}`)[0];
}

function passageToClient(p: Passage, seed: string, listening: boolean): ClientPassage {
  return {
    id: p.id,
    level: p.level,
    title: p.title,
    text: p.text,
    rate: listening ? LISTEN_RATE[p.level] : undefined,
    questions: p.questions.map((q, i) => toClient(`${p.id}#${i}`, q, seed, true)),
  };
}

/** Builds a test form: 4 grammar/vocab items, 1 reading and 1 listening passage per CEFR level. */
export function buildTest(usedPassages: string[], seed: string): ClientTest {
  const use = LEVELS.flatMap((level) =>
    pickN(
      USE_ITEMS.filter((u) => u.level === level),
      4,
      `${seed}:use:${level}`,
    ).map((u) => ({ ...toClient(u.id, u.q, seed, true), level })),
  );
  const reading = LEVELS.map((l) => passageToClient(pickPassage(READING, l, usedPassages, `${seed}:r`), seed, false));
  const listening = LEVELS.map((l) =>
    passageToClient(pickPassage(LISTENING, l, usedPassages, `${seed}:l`), seed, true),
  );
  return { seed, use, reading, listening };
}

/** key → correct answer text, for every placement item. */
function answerKey(): Map<string, { correct: string; level: Level; q: string }> {
  const m = new Map<string, { correct: string; level: Level; q: string }>();
  for (const u of USE_ITEMS) {
    const { correct, q } = parseCompact(u.q);
    m.set(u.id, { correct, level: u.level, q });
  }
  for (const p of [...READING, ...LISTENING]) {
    p.questions.forEach((c, i) => {
      const { correct, q } = parseCompact(c);
      m.set(`${p.id}#${i}`, { correct, level: p.level, q });
    });
  }
  return m;
}

export interface SectionScore {
  score: number;
  detail: Partial<Record<Level, number>>;
  wrong: { key: string; q: string; correct: string; given: string }[];
}

/**
 * Ladder score = Σ over levels of guessing-corrected accuracy.
 * A learner who answers everything right up to B1 and guesses above lands near 3 (= B1).
 */
export function scoreSection(keys: string[], answers: Record<string, string>): SectionScore {
  const ak = answerKey();
  const perLevel: Partial<Record<Level, { right: number; total: number }>> = {};
  const wrong: SectionScore["wrong"] = [];

  for (const key of keys) {
    const item = ak.get(key);
    if (!item) continue;
    const given = answers[key] ?? "";
    const bucket = (perLevel[item.level] ??= { right: 0, total: 0 });
    bucket.total++;
    if (given === item.correct) bucket.right++;
    else if (given && given !== DONT_KNOW) wrong.push({ key, q: item.q, correct: item.correct, given });
  }

  let score = 0;
  const detail: Partial<Record<Level, number>> = {};
  for (const level of LEVELS) {
    const b = perLevel[level];
    if (!b || b.total === 0) continue;
    const pct = b.right / b.total;
    detail[level] = Math.round(pct * 100);
    score += Math.max(0, (pct - 0.25) / 0.75);
  }
  return { score: Math.round(score * 10) / 10, detail, wrong };
}

/** Self-assessment checklist → ladder score (no guessing correction). */
export function scoreChecklist(checkedLevels: Level[], perLevelCount = 2): number {
  let score = 0;
  for (const level of LEVELS) {
    score += checkedLevels.filter((l) => l === level).length / perLevelCount;
  }
  return Math.round(score * 10) / 10;
}
