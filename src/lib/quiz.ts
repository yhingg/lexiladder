import type { Compact } from "@/content/placement";

export const DONT_KNOW = "I don't know / ไม่ทราบ";

export interface ClientQuestion {
  key: string;
  q: string;
  options: string[];
}

export function parseCompact(c: Compact): { q: string; correct: string; options: string[] } {
  const [q, ...options] = c.split("|");
  return { q, correct: options[0], options };
}

/** Simple string hash → deterministic per-seed shuffle (stable between renders). */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function shuffle<T>(arr: T[], seed: string): T[] {
  const out = [...arr];
  let s = hash(seed) || 1;
  for (let i = out.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1103515245) + 12345) >>> 0;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function toClient(key: string, c: Compact, seed: string, withDontKnow = false): ClientQuestion {
  const { q, options } = parseCompact(c);
  const shuffled = shuffle(options, `${seed}:${key}`);
  return { key, q, options: withDontKnow ? [...shuffled, DONT_KNOW] : shuffled };
}

export function pickN<T>(arr: T[], n: number, seed: string): T[] {
  return shuffle(arr, seed).slice(0, n);
}

export function newSeed(): string {
  return Math.random().toString(36).slice(2, 10);
}
