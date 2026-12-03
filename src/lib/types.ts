import type { Level, LevelOrPre, Skill } from "./cefr";

export interface Feedback {
  cefr: LevelOrPre;
  score: number;
  ielts_band: number;
  criteria: { task: string; coherence: string; lexical: string; grammar: string };
  strengths: string[];
  improvements: string[];
  corrections: { original: string; corrected: string; why_th: string }[];
  improved_version: string;
  summary_th: string;
}

export interface SkillResult {
  score: number; // ladder 0–6
  level: LevelOrPre;
  source: "test" | "ai" | "self";
  detail?: Partial<Record<Level, number>>; // % correct per level
}

export interface TestResult {
  id: string;
  kind: "placement" | "reassess";
  date: string;
  at: string;
  skills: Record<Skill, SkillResult>;
  overall: { score: number; level: LevelOrPre };
  ielts: { listening: number; reading: number; writing: number; speaking: number; overall: number };
  writing?: { prompt: string; text: string; feedback?: Feedback };
  speaking?: { prompt: string; transcript: string; feedback?: Feedback; checklist: number };
  usedPassages: string[];
}

export interface Profile {
  createdAt: string;
  planStart: string; // day 1 of the current 4-week cycle
  cycle: number; // 1, 2, 3 …
  skills: Record<Skill, number>; // ladder scores
  lastTestId: string;
  usedPassages: string[];
  minutesPerDay: number;
}

export interface DayLog {
  date: string;
  done: Record<string, { at: string; score?: number }>;
}

export interface SrsCard {
  id: string; // word id or "c:<custom id>"
  box: number; // 0–5
  due: string;
}

export interface CustomWord {
  id: string;
  word: string;
  th: string;
  example: string;
  added: string;
}

export interface Mistake {
  at: string;
  source: string; // e.g. "grammar:b1-passive", "checkpoint"
  key: string;
  q: string;
  correct: string;
  given: string;
}

export interface WorkEntry {
  id: string;
  kind: "writing" | "speaking";
  date: string;
  at: string;
  promptId: string;
  promptText: string;
  text: string;
  level: Level;
  feedback?: Feedback;
  selfRating?: number;
  /** Set on a practice retry: the source it retries (`work:<id>`, `test:<id>`, `gate:<id>`). Retries never count. */
  retryOf?: string;
}

export interface CheckpointEntry {
  date: string;
  week: number;
  correct: number;
  total: number;
}

export interface LadderAttempt {
  stage: number;
  pct: number;
  passed: boolean;
  date: string;
  at: string;
}

export interface LadderProgress {
  current: number; // highest unlocked step (LADDER_MAX + 1 = finished)
  best: Record<string, number>; // step → best score 0–1
  attempts: LadderAttempt[]; // most recent last, capped
  missed: Record<string, string[]>; // step → item keys to practise first next time
}

export interface PracticeLog {
  date: string;
  kind: "reading" | "listening";
  source: string;
  summary: string;
  understanding: number; // 1–5
  minutes: number;
}

// ───────────── Career roadmap ─────────────

export type UnitStep = "listen" | "shadow" | "frames" | "use" | "quiz";

export interface UnitProgress {
  done: UnitStep[];
  best: Partial<Record<"frames" | "quiz", number>>;
  passedAt?: string;
}

export type GateSection = "listening" | "reading" | "use" | "writing" | "speaking";

export interface GateAttempt {
  id: string;
  stage: number;
  formId: string;
  date: string;
  at: string;
  status: "passed" | "failed" | "pending-ai";
  sections: Record<GateSection, number | null>;
  overall: number | null;
  missed: string[];
  writing: { text: string; feedback?: Feedback };
  speaking: { text: string; feedback?: Feedback };
}

/** A task is `${unitId}:${UnitStep}`. */
export interface RemedialPlan {
  stage: number;
  from: string;
  until: string;
  skills: GateSection[];
  units: string[];
  tasks: string[];
  done: string[];
}

export interface RoadmapProgress {
  stage: number; // 1–6; 7 = every stage passed
  startStage: number;
  units: Record<string, UnitProgress>;
  gates: GateAttempt[];
  remedial?: RemedialPlan;
  reports: { key: string; at: string; note?: string }[];
}
