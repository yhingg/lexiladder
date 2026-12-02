import { LISTENING, READING, USE_ITEMS } from "@/content/placement";
import { findGrammar } from "@/content/grammar";
import { findWord, WORDS } from "@/content/vocab";
import { findGateForm, findUnit } from "@/content/roadmap";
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
 * "g:b1-passive#2" (grammar exercise), "v:B2-14" (vocabulary meaning),
 * "uq:s1u01#3" (unit quiz), "gt:s1f1:reading#2" / "gt:s1f1:dict#0" (gate test).
 */
export function getItem(key: string): Item | null {
  if (key.startsWith("uq:") || key.startsWith("gt:")) return getRoadmapItem(key);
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

/** Unit quiz and gate items. Dictation items resolve to their sentence (q "🎧 …", answer = the sentence). */
function getRoadmapItem(key: string): Item | null {
  const uq = /^uq:(s\du\d{2})#(\d+)$/.exec(key);
  if (uq) {
    const unit = findUnit(uq[1]);
    const item = unit?.quiz[Number(uq[2])];
    if (!unit || !item) return null;
    if (item.kind === "dictation") return { key, q: `🎧 ${item.audio}`, correct: item.audio, options: [item.audio], context: unit.title };
    return {
      key,
      q: item.q,
      correct: item.options[0],
      options: [...item.options],
      context: item.audio ? `🎧 "${item.audio}"` : unit.title,
    };
  }
  const gt = /^gt:(s\df\d+):(listening|reading|use|dict)#(\d+)$/.exec(key);
  if (!gt) return null;
  const form = findGateForm(gt[1]);
  if (!form) return null;
  const i = Number(gt[3]);
  if (gt[2] === "dict") {
    const d = form.listening.dictation[i];
    return d ? { key, q: `🎧 ${d.audio}`, correct: d.audio, options: [d.audio] } : null;
  }
  const q =
    gt[2] === "listening" ? form.listening.questions[i] : gt[2] === "reading" ? form.reading.questions[i] : form.use[i];
  if (!q) return null;
  const context =
    gt[2] === "listening"
      ? form.listening.dialogue.lines.map((l) => l.en).join(" / ")
      : gt[2] === "reading"
        ? form.reading.text
        : undefined;
  return { key, q: q.q, correct: q.options[0], options: [...q.options], context };
}
