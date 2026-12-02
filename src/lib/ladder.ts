import { findStage, LADDER_MAX, stageItems, type LadderItem, type LadderStage } from "@/content/listening-ladder";
import { shuffle } from "./quiz";

/** Score needed to unlock the next step. */
export const LADDER_PASS = 0.8;
const DICTATION_COUNT = 5;

export interface ChoiceQuestion {
  key: string;
  en: string;
  options: { th: string; emoji?: string }[];
}

export interface DictationQuestion {
  key: string;
  target: string;
}

export interface LadderSession {
  stage: Omit<LadderStage, "items">;
  seed: string;
  learn: LadderItem[];
  choice: ChoiceQuestion[];
  dictation: DictationQuestion[];
}

/**
 * Where a new learner starts, from the placement listening score (0–6).
 * Deliberately conservative: understanding should feel easy at first.
 */
export function startStage(listeningScore: number | undefined): number {
  if (listeningScore === undefined) return 1;
  if (listeningScore < 0.5) return 1; // Pre-A1 → single words
  if (listeningScore < 1.5) return 9; // A1 → phrases
  if (listeningScore < 2.5) return 17; // A2 → short sentences
  if (listeningScore < 3.5) return 27; // B1 → dialogues
  return 37; // B2+ → stories
}

/** The part of an item the learner types in dictation. */
export function dictationTarget(stage: LadderStage, item: LadderItem): string {
  if (stage.band === "dialogues") return item.en.split(" / ")[0];
  if (stage.band === "stories") return item.en.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? item.en;
  return item.en;
}

export function buildSession(n: number, seed: string, missed: string[] = []): LadderSession | null {
  const stage = findStage(n);
  if (!stage) return null;
  const items = stageItems(stage);
  const missedFirst = (list: LadderItem[]) => [
    ...list.filter((i) => missed.includes(i.key)),
    ...list.filter((i) => !missed.includes(i.key)),
  ];

  const choice = shuffle(items, `${seed}:choice`).map((item) => {
    const others = shuffle(
      items.filter((o) => o.key !== item.key && o.th !== item.th),
      `${seed}:${item.key}`,
    ).slice(0, 3);
    return {
      key: item.key,
      en: item.en,
      options: shuffle([item, ...others], `${seed}:opt:${item.key}`).map((o) => ({ th: o.th, emoji: o.emoji })),
    };
  });

  const dictation =
    stage.band === "words"
      ? []
      : missedFirst(shuffle(items, `${seed}:dict`))
          .slice(0, DICTATION_COUNT)
          .map((item) => ({ key: item.key, target: dictationTarget(stage, item) }));

  const { items: _items, ...meta } = stage;
  void _items;
  return { stage: meta, seed, learn: missedFirst(items), choice, dictation };
}

// ───────────── Dictation scoring ─────────────

const NUMBER_WORDS = [
  "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty",
];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const ORDINAL_END: Record<string, string> = {
  one: "first", two: "second", three: "third", five: "fifth", eight: "eighth", nine: "ninth", twelve: "twelfth",
};

/** 0–9999 as spoken words, without "and" (e.g. 1500 → one thousand five hundred). */
function numberWords(n: number): string[] {
  if (n <= 20) return [NUMBER_WORDS[n]];
  const out: string[] = [];
  if (n >= 1000) out.push(...numberWords(Math.floor(n / 1000)), "thousand");
  const h = Math.floor((n % 1000) / 100);
  if (h) out.push(NUMBER_WORDS[h], "hundred");
  const r = n % 100;
  if (r && r <= 20) out.push(NUMBER_WORDS[r]);
  else if (r) out.push(TENS[Math.floor(r / 10)], ...(r % 10 ? [NUMBER_WORDS[r % 10]] : []));
  return out;
}

function digitToken(w: string): string[] {
  // Leading zeros (phone numbers) and very long numbers are read digit by digit.
  if ((w.length > 1 && w.startsWith("0")) || w.length > 4) return [...w].map((d) => NUMBER_WORDS[Number(d)]);
  return numberWords(Number(w));
}

function ordinalWords(n: number): string {
  const words = numberWords(n);
  const last = words.pop()!;
  const end = ORDINAL_END[last] ?? (last.endsWith("y") ? `${last.slice(0, -1)}ieth` : `${last}th`);
  return [...words, end].join(" ");
}

export function normalizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/\b(\d{1,2}):00\b/g, "$1 o'clock")
    .replace(/\b(\d{1,2}):(\d{2})\b/g, "$1 $2")
    .replace(/(\d),(?=\d{3}\b)/g, "$1")
    .replace(/\b(\d{1,2})(st|nd|rd|th)\b/g, (_, d: string) => ordinalWords(Number(d)))
    .replace(/\bcan't\b/g, "can not")
    .replace(/\bwon't\b/g, "will not")
    .replace(/n't\b/g, " not")
    .replace(/'m\b/g, " am")
    .replace(/'re\b/g, " are")
    .replace(/'ll\b/g, " will")
    .replace(/'ve\b/g, " have")
    .replace(/'d\b/g, " would")
    .replace(/[^a-z0-9'\s-]/g, " ")
    .replace(/-/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .flatMap((w) => (/^\d+$/.test(w) ? digitToken(w) : [w]));
}

/** Longest-common-subsequence word match: returns which target words were heard. */
export function compareDictation(target: string, given: string): { score: number; words: { w: string; ok: boolean }[] } {
  const t = normalizeWords(target);
  const g = normalizeWords(given);
  const dp = Array.from({ length: t.length + 1 }, () => new Array<number>(g.length + 1).fill(0));
  for (let i = t.length - 1; i >= 0; i--) {
    for (let j = g.length - 1; j >= 0; j--) {
      dp[i][j] = t[i] === g[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const ok = new Array<boolean>(t.length).fill(false);
  let i = 0;
  let j = 0;
  while (i < t.length && j < g.length) {
    if (t[i] === g[j]) {
      ok[i] = true;
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  const matched = ok.filter(Boolean).length;
  // Extra words typed that are not in the sentence cost a little, so typing everything can't game it.
  const extra = Math.max(0, g.length - matched);
  const score = t.length ? Math.max(0, (matched - extra * 0.5) / t.length) : 0;
  return { score: Math.min(1, score), words: t.map((w, k) => ({ w, ok: ok[k] })) };
}

// ───────────── Grading a whole attempt ─────────────

export interface LadderResult {
  stage: number;
  pct: number;
  passed: boolean;
  choice: { key: string; en: string; correct: string; given: string; ok: boolean }[];
  dictation: { key: string; target: string; given: string; score: number; words: { w: string; ok: boolean }[] }[];
  missed: string[];
}

export function gradeAttempt(
  n: number,
  choices: Record<string, string>,
  dictation: Record<string, string>,
): LadderResult | null {
  const stage = findStage(n);
  if (!stage) return null;
  const items = new Map(stageItems(stage).map((i) => [i.key, i]));

  const choiceRows = Object.keys(choices)
    .filter((k) => items.has(k))
    .map((key) => {
      const item = items.get(key)!;
      const given = choices[key] ?? "";
      return { key, en: item.en, correct: item.th, given, ok: given === item.th };
    });
  const dictRows = Object.keys(dictation)
    .filter((k) => items.has(k))
    .map((key) => {
      const target = dictationTarget(stage, items.get(key)!);
      const given = dictation[key] ?? "";
      return { key, target, given, ...compareDictation(target, given) };
    });

  const total = choiceRows.length + dictRows.length;
  const points = choiceRows.filter((r) => r.ok).length + dictRows.reduce((a, r) => a + r.score, 0);
  const pct = total ? points / total : 0;
  // Require a complete attempt: every item answered in the choice round.
  const complete = choiceRows.length === items.size;
  const missed = [
    ...new Set([...choiceRows.filter((r) => !r.ok).map((r) => r.key), ...dictRows.filter((r) => r.score < 0.8).map((r) => r.key)]),
  ];
  return {
    stage: n,
    pct: Math.round(pct * 100) / 100,
    passed: complete && pct >= LADDER_PASS,
    choice: choiceRows,
    dictation: dictRows,
    missed,
  };
}

export { LADDER_MAX };
