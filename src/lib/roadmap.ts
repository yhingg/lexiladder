// Pure roadmap rules. No server-only imports: client components use these too.
import { findGateForm, findUnit, gateFormsFor, STAGES, UNITS, unitsFor, type GateForm, type Unit } from "@/content/roadmap";
import type { Skill } from "./cefr";
import { addDays, diffDays } from "./date";
import { compareDictation } from "./ladder";
import { shuffle } from "./quiz";
import type { GateAttempt, GateSection, RemedialPlan, RoadmapProgress, UnitProgress, UnitStep } from "./types";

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

/**
 * Projected date for finishing the current stage's units, from the learner's real pace
 * (days between the first and latest passed unit). Null until two units are passed.
 */
export function estimateNextStage(rm: RoadmapProgress, today: string): string | null {
  const units = unitsFor(rm.stage);
  const dates = units.flatMap((u) => (rm.units[u.id]?.passedAt ? [rm.units[u.id].passedAt!] : [])).sort();
  if (dates.length < 2) return null;
  const perUnit = diffDays(dates[0], dates.at(-1)!) / (dates.length - 1);
  return addDays(today, Math.ceil((units.length - dates.length) * perUnit));
}

export function passedUnits(rm: RoadmapProgress): Unit[] {
  return UNITS.filter((u) => isPassed(rm, u.id)).sort((a, b) => a.stage - b.stage || a.n - b.n);
}

/** Units of stages below the current one: always open for review (spec §5), e.g. after starting at stage 2. */
export function earlierStageUnits(rm: RoadmapProgress): Unit[] {
  return UNITS.filter((u) => u.stage < rm.stage).sort((a, b) => a.stage - b.stage || a.n - b.n);
}

// ───────────── Answer matching ─────────────

/**
 * The listen step finishes once every line was played. A finished step may be skipped on review,
 * but a remedial task always needs the full listen, or it could be ticked without practice.
 */
export function canFinishListen(o: { heard: number; total: number; stepDone: boolean; taskId: string }): boolean {
  return o.heard >= o.total || (o.stepDone && o.taskId !== "remedial");
}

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

// ───────────── Gate test ─────────────

export const GATE_PASS = 0.75;
export const GATE_FLOOR = 0.6;
export const REMEDIAL_DAYS = 14;
/** `rm.stage` after the last stage is passed. */
export const ROADMAP_DONE = 7;

export type GateBlock = "units" | "remedial" | "pending" | "no-content";

export function canTakeGate(rm: RoadmapProgress, date: string): { ok: true } | { ok: false; reason: GateBlock } {
  const units = unitsFor(rm.stage);
  if (!units.length || !gateFormsFor(rm.stage).length) return { ok: false, reason: "no-content" };
  const last = rm.gates.filter((g) => g.stage === rm.stage).at(-1);
  // A pending attempt on a form that was since removed can never be graded, so it must not block.
  if (last?.status === "pending-ai" && findGateForm(last.formId)) return { ok: false, reason: "pending" };
  if (units.some((u) => !isPassed(rm, u.id))) return { ok: false, reason: "units" };
  if (rm.remedial && !remedialReady(rm, date)) return { ok: false, reason: "remedial" };
  return { ok: true };
}

/** The form of the current stage used least often; ties go to array order. */
export function pickGateForm(rm: RoadmapProgress): GateForm | null {
  const forms = gateFormsFor(rm.stage);
  const uses = (id: string) => rm.gates.filter((g) => g.formId === id).length;
  return forms.reduce<GateForm | null>((best, f) => (!best || uses(f.id) < uses(best.id) ? f : best), null);
}

export function gateKey(formId: string, part: "listening" | "reading" | "use" | "dict", i: number): string {
  return `gt:${formId}:${part}#${i}`;
}

export function gradeGateObjective(
  form: GateForm,
  answers: Record<string, string>,
): { listening: number; reading: number; use: number; missed: string[] } {
  const missed: string[] = [];
  const choice = (part: "listening" | "reading" | "use", list: { options: string[] }[]) => {
    let correct = 0;
    list.forEach((q, i) => {
      const key = gateKey(form.id, part, i);
      if (answers[key] === q.options[0]) correct++;
      else missed.push(key);
    });
    return correct;
  };
  const lq = choice("listening", form.listening.questions);
  let dict = 0;
  form.listening.dictation.forEach((d, i) => {
    const key = gateKey(form.id, "dict", i);
    const s = compareDictation(d.audio, answers[key] ?? "").score;
    dict += s;
    if (s < STEP_PASS) missed.push(key);
  });
  const rq = choice("reading", form.reading.questions);
  const uq = choice("use", form.use);
  const ratio = (a: number, n: number) => (n ? a / n : 0);
  return {
    listening: ratio(lq + dict, form.listening.questions.length + form.listening.dictation.length),
    reading: ratio(rq, form.reading.questions.length),
    use: ratio(uq, form.use.length),
    missed,
  };
}

/** Converts an AI ladder score (0–6) into a section percentage against the stage's target. */
export function aiSectionPct(score: number, stage: number): number {
  const target = STAGES.find((s) => s.n === stage)?.targetScore ?? 2;
  return Math.min(1, Math.max(0, score / target));
}

const GATE_SECTIONS: GateSection[] = ["listening", "reading", "use", "writing", "speaking"];

export function gateResult(sections: Record<GateSection, number | null>): { overall: number | null; passed: boolean } {
  const values = GATE_SECTIONS.map((s) => sections[s]);
  if (values.some((v) => v === null)) return { overall: null, passed: false };
  const nums = values as number[];
  const overall = Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 10_000) / 10_000;
  return { overall, passed: overall >= GATE_PASS && nums.every((v) => v >= GATE_FLOOR) };
}

const STEPS_FOR: Record<"listening" | "reading" | "use" | "dict", UnitStep[]> = {
  listening: ["listen", "shadow"],
  dict: ["listen", "shadow"],
  use: ["frames", "quiz"],
  reading: ["quiz"],
};
const MAX_REMEDIAL_TASKS = 20;

function unitOfKey(form: GateForm, key: string): { unit: string; part: keyof typeof STEPS_FOR } | null {
  const m = /^gt:[^:]+:(listening|reading|use|dict)#(\d+)$/.exec(key);
  if (!m) return null;
  const part = m[1] as keyof typeof STEPS_FOR;
  const i = Number(m[2]);
  const unit =
    part === "listening"
      ? form.listening.questions[i]?.unit
      : part === "dict"
        ? form.listening.dictation[i]?.unit
        : part === "reading"
          ? form.reading.questions[i]?.unit
          : form.use[i]?.unit;
  return unit ? { unit, part } : null;
}

export function buildRemedial(form: GateForm, attempt: GateAttempt, date: string): RemedialPlan {
  const skills = GATE_SECTIONS.filter((s) => (attempt.sections[s] ?? 0) < GATE_PASS);
  const productiveWeak = skills.includes("writing") || skills.includes("speaking");

  const count = new Map<string, number>();
  const steps = new Map<string, Set<UnitStep>>();
  for (const key of attempt.missed) {
    const hit = unitOfKey(form, key);
    if (!hit) continue;
    count.set(hit.unit, (count.get(hit.unit) ?? 0) + 1);
    const set = steps.get(hit.unit) ?? new Set<UnitStep>();
    STEPS_FOR[hit.part].forEach((s) => set.add(s));
    steps.set(hit.unit, set);
  }

  let units = [...count.keys()].sort((a, b) => count.get(b)! - count.get(a)!);
  if (productiveWeak) units.forEach((u) => steps.get(u)!.add("use"));
  if (!units.length) {
    units = unitsFor(attempt.stage).map((u) => u.id);
    units.forEach((u) => steps.set(u, new Set(["use"])));
  }
  const tasks = units
    .flatMap((u) => UNIT_STEPS.filter((s) => steps.get(u)!.has(s)).map((s) => `${u}:${s}`))
    .slice(0, MAX_REMEDIAL_TASKS);

  return { stage: attempt.stage, from: date, until: addDays(date, REMEDIAL_DAYS), skills, units, tasks, done: [] };
}

/** Stores an attempt (replacing one with the same id) and applies its outcome. */
export function applyGate(rm: RoadmapProgress, attempt: GateAttempt): RoadmapProgress {
  const i = rm.gates.findIndex((g) => g.id === attempt.id);
  const gates = i >= 0 ? rm.gates.map((g, k) => (k === i ? attempt : g)) : [...rm.gates, attempt];
  const next: RoadmapProgress = { ...rm, gates };
  if (attempt.status === "passed") {
    next.stage = Math.min(ROADMAP_DONE, Math.max(rm.stage, attempt.stage + 1));
    delete next.remedial;
  } else if (attempt.status === "failed") {
    const form = findGateForm(attempt.formId);
    if (form) next.remedial = buildRemedial(form, attempt, attempt.date);
  }
  return next;
}

/** Remedial tasks whose unit still exists (content may be edited after the plan was built). */
export function liveRemedialTasks(r: RemedialPlan): string[] {
  return r.tasks.filter((t) => !!findUnit(t.split(":")[0]));
}

export function remedialReady(rm: RoadmapProgress, date: string): boolean {
  const r = rm.remedial;
  if (!r) return true;
  return date >= r.until && liveRemedialTasks(r).every((t) => r.done.includes(t));
}
