import { LISTENING, READING, USE_ITEMS } from "@/content/placement";
import { findGrammar } from "@/content/grammar";
import { findWord, WORDS } from "@/content/vocab";
import { parseCompact, pickN } from "./quiz";

export interface Item {
  key: string;
  q: string;
  correct: string;
  options: string[]; // unshuffled; options[0] is correct
  context?: string;
}

/**
 * Resolves any quiz key used across the app back to its question and answer.
 * Keys: "use-B1-3" (placement), "r-B1-1#0" / "l-A2-1#2" (passages),
 * "g:b1-passive#2" (grammar exercise), "v:B2-14" (vocabulary meaning).
 */
export function getItem(key: string): Item | null {
  if (key.startsWith("g:")) {
    const [topicId, idx] = key.slice(2).split("#");
    const c = findGrammar(topicId)?.ex[Number(idx)];
    if (!c) return null;
    const p = parseCompact(c);
    return { key, q: p.q, correct: p.correct, options: p.options };
  }
  if (key.startsWith("v:")) {
    const w = findWord(key.slice(2));
    if (!w) return null;
    const distractors = pickN(
      WORDS.filter((x) => x.level === w.level && x.id !== w.id).map((x) => x.th),
      3,
      key,
    );
    return { key, q: `"${w.word}" (${w.pos}) means…`, correct: w.th, options: [w.th, ...distractors], context: w.example };
  }
  const u = USE_ITEMS.find((x) => x.id === key);
  if (u) {
    const p = parseCompact(u.q);
    return { key, q: p.q, correct: p.correct, options: p.options };
  }
  const [pid, idx] = key.split("#");
  const passage = [...READING, ...LISTENING].find((x) => x.id === pid);
  const c = passage?.questions[Number(idx)];
  if (passage && c) {
    const p = parseCompact(c);
    return { key, q: p.q, correct: p.correct, options: p.options, context: passage.title };
  }
  return null;
}
