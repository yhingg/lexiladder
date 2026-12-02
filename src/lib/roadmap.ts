// Pure roadmap rules. No server-only imports: client components use these too.
import { findUnit, UNITS, unitsFor, type Unit } from "@/content/roadmap";
import type { Skill } from "./cefr";
import { compareDictation } from "./ladder";
import { shuffle } from "./quiz";
import type { RoadmapProgress, UnitProgress, UnitStep } from "./types";

/** Score needed on the frame drill and the unit quiz. */
export const STEP_PASS = 0.8;
/** Share of words that must match for a shadowed line to count as a match. Never blocks. */
export const SHADOW_MATCH = 0.7;
export const UNIT_STEPS: UnitStep[] = ["listen", "shadow", "frames", "use", "quiz"];

// ───────────── Start and progress ─────────────

export function startRoadmapStage(skills?: Record<Skill, number>): 1 | 2 | 3 {
  if (!skills) return 1;
  const low = Math.min(skills.speaking, skills.listening);
  if (low < 1.5) return 1;
  if (low < 2.5) return 2;
  return 3;
}

export function newRoadmap(skills?: Record<Skill, number>): RoadmapProgress {
  const stage = startRoadmapStage(skills);
  return { stage, startStage: stage, units: {}, gates: [], reports: [] };
}

const isPassed = (rm: RoadmapProgress, unitId: string) => !!rm.units[unitId]?.passedAt;

export function unitUnlocked(rm: RoadmapProgress, unitId: string): boolean {
  const unit = findUnit(unitId);
  if (!unit) return false;
  if (unit.stage < rm.stage) return true;
  if (unit.stage > rm.stage) return false;
  const list = unitsFor(unit.stage);
  const i = list.findIndex((u) => u.id === unitId);
  return i === 0 || isPassed(rm, list[i - 1].id);
}

export function stepUnlocked(rm: RoadmapProgress, unitId: string, step: UnitStep): boolean {
  if (!unitUnlocked(rm, unitId)) return false;
  const done = rm.units[unitId]?.done ?? [];
  return UNIT_STEPS.slice(0, UNIT_STEPS.indexOf(step)).every((s) => done.includes(s));
}

export function nextStep(rm: RoadmapProgress, unitId: string): UnitStep | null {
  const done = rm.units[unitId]?.done ?? [];
  return UNIT_STEPS.find((s) => !done.includes(s)) ?? null;
}

/** Records one attempt at a step. Frames and quiz count as done only at `STEP_PASS`. Pure. */
export function recordStep(
  rm: RoadmapProgress,
  unitId: string,
  step: UnitStep,
  date: string,
  score?: number,
): RoadmapProgress {
  const prev: UnitProgress = rm.units[unitId] ?? { done: [], best: {} };
  const up: UnitProgress = { ...prev, done: [...prev.done], best: { ...prev.best } };
  let passed = true;
  if (step === "frames" || step === "quiz") {
    const s = score ?? 0;
    up.best[step] = Math.max(up.best[step] ?? 0, s);
    passed = s >= STEP_PASS;
  }
  if (passed && !up.done.includes(step)) up.done.push(step);
  if (passed && step === "quiz") up.passedAt ??= date;

  let remedial = rm.remedial;
  const task = `${unitId}:${step}`;
  if (passed && remedial?.tasks.includes(task) && !remedial.done.includes(task)) {
    remedial = { ...remedial, done: [...remedial.done, task] };
  }
  return { ...rm, units: { ...rm.units, [unitId]: up }, remedial };
}

/** The first unit of the current stage that is not passed yet; null when none (or no content). */
export function currentUnit(rm: RoadmapProgress): Unit | null {
  return unitsFor(rm.stage).find((u) => !isPassed(rm, u.id)) ?? null;
}

export function passedUnits(rm: RoadmapProgress): Unit[] {
  return UNITS.filter((u) => isPassed(rm, u.id)).sort((a, b) => a.stage - b.stage || a.n - b.n);
}

// ───────────── Answer matching ─────────────

export function shadowMatch(target: string, heard: string): boolean {
  return compareDictation(target, heard).score >= SHADOW_MATCH;
}

export interface FrameDrillItem {
  key: string; // `${frameIndex}.${exampleIndex}`
  th: string;
  pattern: string;
  target: string;
}

export function buildFrameDrill(unit: Unit, seed: string, n = 12): FrameDrillItem[] {
  const all = unit.frames.flatMap((f, fi) =>
    f.examples.map(([en, th], ei) => ({ key: `${fi}.${ei}`, th, pattern: f.en, target: en })),
  );
  return shuffle(all, seed).slice(0, n);
}

export function gradeFrameDrill(
  unit: Unit,
  seed: string,
  answers: Record<string, string>,
): { pct: number; items: { key: string; ok: boolean; score: number }[] } {
  const items = buildFrameDrill(unit, seed).map((i) => {
    const score = compareDictation(i.target, answers[i.key] ?? "").score;
    return { key: i.key, ok: score >= STEP_PASS, score };
  });
  const pct = items.length ? items.reduce((a, i) => a + i.score, 0) / items.length : 0;
  return { pct, items };
}

export function unitQuizKey(unitId: string, i: number): string {
  return `uq:${unitId}#${i}`;
}

export function gradeUnitQuiz(unit: Unit, answers: Record<string, string>): { pct: number; wrong: string[] } {
  const wrong: string[] = [];
  unit.quiz.forEach((item, i) => {
    const key = unitQuizKey(unit.id, i);
    const given = answers[key] ?? "";
    const ok =
      item.kind === "choice" ? given === item.options[0] : compareDictation(item.audio, given).score >= STEP_PASS;
    if (!ok) wrong.push(key);
  });
  const total = unit.quiz.length;
  return { pct: total ? (total - wrong.length) / total : 0, wrong };
}
