export const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
export type Level = (typeof LEVELS)[number];
export type LevelOrPre = Level | "Pre-A1";

export const SKILLS = ["use", "reading", "listening", "writing", "speaking"] as const;
export type Skill = (typeof SKILLS)[number];

export const SKILL_INFO: Record<Skill, { en: string; th: string; icon: string }> = {
  use: { en: "Grammar & Vocabulary", th: "ไวยากรณ์และคำศัพท์", icon: "📐" },
  reading: { en: "Reading", th: "การอ่าน", icon: "📖" },
  listening: { en: "Listening", th: "การฟัง", icon: "🎧" },
  writing: { en: "Writing", th: "การเขียน", icon: "✍️" },
  speaking: { en: "Speaking", th: "การพูด", icon: "🗣️" },
};

export const LEVEL_INFO: Record<LevelOrPre, { name: string; th: string; can: string; color: string }> = {
  "Pre-A1": {
    name: "Starter",
    th: "ก่อนเริ่มต้น",
    can: "รู้คำศัพท์พื้นฐานบางคำ ยังสื่อสารเป็นประโยคไม่ได้",
    color: "#94a3b8",
  },
  A1: {
    name: "Beginner",
    th: "เริ่มต้น",
    can: "แนะนำตัวเอง ถาม-ตอบเรื่องง่าย ๆ ในชีวิตประจำวันได้ ถ้าอีกฝ่ายพูดช้าและชัด",
    color: "#22c55e",
  },
  A2: {
    name: "Elementary",
    th: "พื้นฐาน",
    can: "สื่อสารเรื่องคุ้นเคย เช่น ซื้อของ งาน ครอบครัว เล่าเรื่องในอดีตแบบง่าย ๆ ได้",
    color: "#14b8a6",
  },
  B1: {
    name: "Intermediate",
    th: "กลาง",
    can: "เข้าใจใจความหลักเรื่องคุ้นเคย รับมือสถานการณ์ตอนเดินทาง เล่าประสบการณ์และให้เหตุผลสั้น ๆ ได้",
    color: "#3b82f6",
  },
  B2: {
    name: "Upper-Intermediate",
    th: "กลางค่อนสูง",
    can: "เข้าใจบทความซับซ้อนและเรื่องเชิงเทคนิคในสายงาน คุยกับเจ้าของภาษาได้ลื่นไหล อธิบายข้อดีข้อเสียได้",
    color: "#6366f1",
  },
  C1: {
    name: "Advanced",
    th: "สูง",
    can: "เข้าใจเนื้อหายาวและยาก จับความหมายแฝงได้ ใช้ภาษาได้ยืดหยุ่นในงานวิชาการและอาชีพ",
    color: "#a855f7",
  },
  C2: {
    name: "Proficient",
    th: "เชี่ยวชาญ",
    can: "เข้าใจแทบทุกอย่างที่อ่านหรือฟัง สรุปและถ่ายทอดได้แม่นยำ แยกความต่างของความหมายเล็ก ๆ ได้",
    color: "#ec4899",
  },
};

export function levelIndex(l: LevelOrPre): number {
  return l === "Pre-A1" ? -1 : LEVELS.indexOf(l);
}

/** Ladder score: 0 = Pre-A1, 1 = A1 … 6 = C2 (fractions allowed). */
export function levelToScore(l: LevelOrPre): number {
  return levelIndex(l) + 1;
}

export function scoreToLevel(score: number): LevelOrPre {
  if (score < 0.5) return "Pre-A1";
  const i = Math.min(LEVELS.length - 1, Math.round(score) - 1);
  return LEVELS[i];
}

export function nextLevel(l: LevelOrPre): Level {
  const i = levelIndex(l);
  return LEVELS[Math.min(LEVELS.length - 1, i + 1)];
}

/** "Practice one step above" (i+1) for a skill level. */
export function practiceLevel(l: LevelOrPre): Level {
  return nextLevel(l);
}

// Approximate published CEFR ↔ IELTS alignment, interpolated on the ladder score.
const IELTS_POINTS: [number, number][] = [
  [0, 1.5],
  [1, 2.5],
  [2, 3.5],
  [3, 4.5],
  [4, 6.0],
  [5, 7.5],
  [6, 8.5],
];

export function scoreToIelts(score: number): number {
  const s = Math.max(0, Math.min(6.4, score));
  if (s >= 6) return s >= 6.3 ? 9 : 8.5;
  for (let i = 0; i < IELTS_POINTS.length - 1; i++) {
    const [x0, y0] = IELTS_POINTS[i];
    const [x1, y1] = IELTS_POINTS[i + 1];
    if (s >= x0 && s <= x1) {
      const y = y0 + ((s - x0) / (x1 - x0)) * (y1 - y0);
      return Math.round(y * 2) / 2;
    }
  }
  return 1.5;
}

/** IELTS overall: mean of the four skills rounded to the nearest half band (.25 rounds up). */
export function overallIelts(bands: number[]): number {
  const avg = bands.reduce((a, b) => a + b, 0) / bands.length;
  return Math.round(avg * 2) / 2;
}

export function formatScore(score: number): string {
  return score.toFixed(1);
}

/**
 * Where a ladder score sits inside its CEFR level. Levels change at x.5,
 * so A2 spans [1.5, 2.5) and Pre-A1 spans [0, 0.5). pct is 0–1.
 */
export function levelProgress(score: number): { level: LevelOrPre; next: Level | null; pct: number } {
  const level = scoreToLevel(score);
  const i = levelIndex(level);
  const lower = i < 0 ? 0 : i + 0.5;
  const width = i < 0 ? 0.5 : 1;
  const next = i + 1 < LEVELS.length ? LEVELS[i + 1] : null;
  return { level, next, pct: Math.min(1, Math.max(0, (score - lower) / width)) };
}
