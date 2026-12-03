"use server";

import { revalidatePath } from "next/cache";
import { AI_ENABLED, assess } from "@/lib/ai";
import {
  levelToScore,
  overallIelts,
  scoreToIelts,
  scoreToLevel,
  SKILLS,
  type Level,
  type Skill,
} from "@/lib/cefr";
import { addDays, isDate, today } from "@/lib/date";
import { getItem } from "@/lib/items";
import { scoreChecklist, scoreSection } from "@/lib/placement";
import { DONT_KNOW } from "@/lib/quiz";
import {
  addCustomWords,
  addMistakes,
  bumpAiUsage,
  getLadder,
  getRoadmap,
  getProfile,
  gradeCard,
  markDone,
  removeMistakes,
  saveCheckpoint,
  saveLadder,
  savePractice,
  saveProfile,
  saveRoadmap,
  saveTest,
  saveWork,
} from "@/lib/store";
import { cyclePosition, skillLevels } from "@/lib/plan";
import { gradeAttempt, LADDER_MAX, type LadderResult } from "@/lib/ladder";
import { findPrompt } from "@/content/prompts";
import { findGateForm, findUnit, findUnitPrompt, stageInfo } from "@/content/roadmap";
import {
  aiSectionPct,
  applyGate,
  canTakeGate,
  gateResult,
  gradeFrameDrill,
  gradeGateObjective,
  gradeUnitQuiz,
  recordStep,
  STEP_PASS,
  stepUnlocked,
} from "@/lib/roadmap";
import { PLACEMENT_SPEAKING_PROMPT, PLACEMENT_WRITING_PROMPT } from "@/content/placement";
import { isRetrySrc, resolveRetrySource } from "@/lib/retry";
import type { Feedback, GateAttempt, RoadmapProgress, SkillResult, TestResult, UnitStep } from "@/lib/types";

const LOCKED = "ยังไม่ปลดล็อก";
const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const safeDate = (d: string | undefined) => (isDate(d) ? d : today());

// ───────────────────────── Placement / reassessment ─────────────────────────

export interface TestSubmission {
  mode: "placement" | "reassess";
  useKeys: string[];
  readingKeys: string[];
  listeningKeys: string[];
  passageIds: string[];
  answers: Record<string, string>;
  writingText: string;
  writingSelf: Level | null;
  speakingTranscript: string;
  speakingChecked: Level[];
}

export async function submitTest(sub: TestSubmission): Promise<{ id?: string; error?: string }> {
  const use = scoreSection(sub.useKeys, sub.answers);
  const reading = scoreSection(sub.readingKeys, sub.answers);
  const listening = scoreSection(sub.listeningKeys, sub.answers);

  // Writing: AI examiner when available, otherwise the learner's own choice of descriptor.
  let writingFeedback: Feedback | undefined;
  let writing: SkillResult;
  const wc = wordCount(sub.writingText);
  if (AI_ENABLED && wc >= 20) {
    try {
      writingFeedback = await assess({ kind: "writing", prompt: PLACEMENT_WRITING_PROMPT.text, text: sub.writingText });
    } catch (e) {
      console.error("writing assessment failed", e);
    }
  }
  if (writingFeedback) {
    writing = { score: writingFeedback.score, level: writingFeedback.cefr, source: "ai" };
  } else if (sub.writingSelf) {
    // Self-rating is capped one level above the grammar/vocabulary result to limit over-estimation.
    const s = Math.min(levelToScore(sub.writingSelf), use.score + 1);
    writing = { score: s, level: scoreToLevel(s), source: "self" };
  } else {
    const s = wc < 20 ? Math.min(1, use.score) : Math.max(0, use.score - 0.5);
    writing = { score: s, level: scoreToLevel(s), source: "self" };
  }

  // Speaking: self-assessment checklist, blended with AI on the transcript when available.
  const checklist = scoreChecklist(sub.speakingChecked);
  let speakingFeedback: Feedback | undefined;
  if (AI_ENABLED && wordCount(sub.speakingTranscript) >= 25) {
    try {
      speakingFeedback = await assess({ kind: "speaking", prompt: PLACEMENT_SPEAKING_PROMPT.text, text: sub.speakingTranscript });
    } catch (e) {
      console.error("speaking assessment failed", e);
    }
  }
  const speakingScore = speakingFeedback
    ? Math.round((speakingFeedback.score * 0.6 + checklist * 0.4) * 10) / 10
    : checklist;
  const speaking: SkillResult = {
    score: speakingScore,
    level: scoreToLevel(speakingScore),
    source: speakingFeedback ? "ai" : "self",
  };

  const skills: Record<Skill, SkillResult> = {
    use: { score: use.score, level: scoreToLevel(use.score), source: "test", detail: use.detail },
    reading: { score: reading.score, level: scoreToLevel(reading.score), source: "test", detail: reading.detail },
    listening: { score: listening.score, level: scoreToLevel(listening.score), source: "test", detail: listening.detail },
    writing,
    speaking,
  };
  const overallScore = Math.round((SKILLS.reduce((a, s) => a + skills[s].score, 0) / SKILLS.length) * 10) / 10;

  const bands = {
    listening: scoreToIelts(skills.listening.score),
    reading: scoreToIelts(skills.reading.score),
    writing: writingFeedback?.ielts_band ?? scoreToIelts(writing.score),
    speaking: speakingFeedback
      ? Math.round(((speakingFeedback.ielts_band + scoreToIelts(checklist)) / 2) * 2) / 2
      : scoreToIelts(speaking.score),
  };

  const date = today();
  const id = `${date}-${Date.now().toString(36)}`;
  const result: TestResult = {
    id,
    kind: sub.mode,
    date,
    at: new Date().toISOString(),
    skills,
    overall: { score: overallScore, level: scoreToLevel(overallScore) },
    ielts: { ...bands, overall: overallIelts(Object.values(bands)) },
    writing: { prompt: PLACEMENT_WRITING_PROMPT.text, text: sub.writingText, feedback: writingFeedback },
    speaking: {
      prompt: PLACEMENT_SPEAKING_PROMPT.text,
      transcript: sub.speakingTranscript,
      feedback: speakingFeedback,
      checklist,
    },
    usedPassages: sub.passageIds,
  };
  await saveTest(result);

  await addMistakes(
    [...use.wrong, ...reading.wrong, ...listening.wrong].map((w) => ({
      source: sub.mode,
      key: w.key,
      q: w.q,
      correct: w.correct,
      given: w.given,
    })),
  );

  const prev = await getProfile();
  const isFirst = !prev;
  await saveProfile({
    createdAt: prev?.createdAt ?? new Date().toISOString(),
    planStart: isFirst || sub.mode === "placement" ? date : addDays(date, 1),
    cycle: isFirst ? 1 : (prev.cycle ?? 1) + 1,
    skills: Object.fromEntries(SKILLS.map((s) => [s, skills[s].score])) as Record<Skill, number>,
    lastTestId: id,
    usedPassages: [...new Set([...(prev?.usedPassages ?? []), ...sub.passageIds])],
    minutesPerDay: prev?.minutesPerDay ?? 45,
  });

  if (sub.mode === "reassess") await markDone(date, "reassess");
  revalidatePath("/", "layout");
  return { id };
}

// ───────────────────────── Generic task completion ─────────────────────────

export async function completeTask(date: string, taskId: string, score?: number) {
  await markDone(safeDate(date), taskId, score);
  revalidatePath("/", "layout");
}

// ───────────────────────── Vocabulary ─────────────────────────

export async function gradeWord(id: string, result: "known" | "learn" | "remembered" | "forgot") {
  await gradeCard(id, result);
}

export async function addWords(words: { word: string; th: string; example: string }[]) {
  await addCustomWords(
    words
      .map((w) => ({ word: w.word.trim(), th: w.th.trim(), example: w.example.trim() }))
      .filter((w) => w.word),
  );
  revalidatePath("/vocab");
}

// ───────────────────────── Quizzes (grammar, checkpoint, review) ─────────────────────────

export interface QuizResult {
  correct: number;
  total: number;
  details: { key: string; q: string; correct: string; given: string; ok: boolean }[];
}

function gradeKeys(keys: string[], answers: Record<string, string>, source: string) {
  const details: QuizResult["details"] = [];
  for (const key of keys) {
    const item = getItem(key);
    if (!item) continue;
    const given = answers[key] ?? "";
    details.push({ key, q: item.q, correct: item.correct, given, ok: given === item.correct });
  }
  const wrong = details.filter((d) => !d.ok && d.given && d.given !== DONT_KNOW);
  return {
    result: { correct: details.filter((d) => d.ok).length, total: details.length, details } as QuizResult,
    mistakes: wrong.map((w) => ({ source, key: w.key, q: w.q, correct: w.correct, given: w.given })),
  };
}

export async function submitQuiz(opts: {
  kind: "grammar" | "checkpoint" | "review";
  source: string;
  date: string;
  taskId: string;
  keys: string[];
  answers: Record<string, string>;
}): Promise<QuizResult> {
  const date = safeDate(opts.date);
  const { result, mistakes } = gradeKeys(opts.keys, opts.answers, opts.source);
  await addMistakes(mistakes);
  // Anything answered correctly is cleared from the mistakes list.
  await removeMistakes(result.details.filter((d) => d.ok).map((d) => d.key));

  const pct = result.total ? result.correct / result.total : 0;
  await markDone(date, opts.taskId, Math.round(pct * 100));

  if (opts.kind === "checkpoint") {
    const profile = await getProfile();
    const week = profile ? (cyclePosition(profile, date)?.week ?? 0) : 0;
    await saveCheckpoint({ date, week, correct: result.correct, total: result.total });
  }
  revalidatePath("/", "layout");
  return result;
}

// ───────────────────────── Writing & speaking ─────────────────────────

export async function submitWork(opts: {
  kind: "writing" | "speaking";
  promptId: string;
  text: string;
  date: string;
  taskId: string;
  selfRating?: number;
}): Promise<{ id?: string; error?: string }> {
  const prompt = findPrompt(opts.promptId) ?? findUnitPrompt(opts.promptId);
  if (!prompt) return { error: "Unknown prompt" };
  const text = opts.text.trim();
  if (wordCount(text) < 5) return { error: "Please write (or say) a bit more first." };

  // A unit task ("u:<unitId>:task") also completes the unit's "use" step.
  const unitId = /^u:(s\du\d{2}):task$/.exec(opts.promptId)?.[1];
  const rm = unitId ? await getRoadmap() : null;
  if (unitId && (!rm || !stepUnlocked(rm, unitId, "use"))) return { error: LOCKED };

  const profile = await getProfile();
  const level: Level = unitId ? prompt.level : profile ? skillLevels(profile)[opts.kind] : prompt.level;

  let feedback: Feedback | undefined;
  let error: string | undefined;
  if (AI_ENABLED) {
    try {
      await bumpAiUsage();
      feedback = await assess({ kind: opts.kind, prompt: prompt.text, text, targetLevel: level });
    } catch (e) {
      console.error("assessment failed", e);
      error = "AI feedback is unavailable right now — your work was saved.";
    }
  }

  const date = safeDate(opts.date);
  const id = `${date}-${opts.kind}-${Date.now().toString(36)}`;
  await saveWork({
    id,
    kind: opts.kind,
    date,
    at: new Date().toISOString(),
    promptId: prompt.id,
    promptText: prompt.text,
    text,
    level,
    feedback,
    selfRating: opts.selfRating,
  });
  await markDone(date, opts.taskId || opts.kind, feedback ? Math.round(feedback.score * 10) / 10 : undefined);
  if (unitId && rm) await saveRoadmap(recordStep(rm, unitId, "use", date));
  revalidatePath("/", "layout");
  return { id, error };
}

// ───────────────────────── Speaking retry (practice, never counted) ─────────────────────────

/**
 * Says a speaking answer again with the first attempt's advice in hand. The AI grades it, but the
 * first attempt is the one that counts: no day task, unit step, gate, skill or roadmap change.
 */
export async function submitRetry(opts: { src: string; text: string; date: string }): Promise<{ id?: string; error?: string }> {
  const source = isRetrySrc(opts.src) ? await resolveRetrySource(opts.src) : null;
  if (!source) return { error: "ไม่พบงานต้นฉบับ" };
  const text = opts.text.trim();
  if (wordCount(text) < 5) return { error: "Please write (or say) a bit more first." };

  let feedback: Feedback | undefined;
  let error: string | undefined;
  if (AI_ENABLED) {
    try {
      await bumpAiUsage();
      feedback = await assess({
        kind: "speaking",
        prompt: source.promptText,
        text,
        targetLevel: source.level,
        previous: { text: source.firstText, feedback: source.firstFeedback },
      });
    } catch (e) {
      console.error("retry assessment failed", e);
      error = "AI feedback is unavailable right now — your work was saved.";
    }
  }

  const date = safeDate(opts.date);
  const id = `${date}-retry-${Date.now().toString(36)}`;
  await saveWork({
    id,
    kind: "speaking",
    date,
    at: new Date().toISOString(),
    promptId: source.src,
    promptText: source.promptText,
    text,
    level: source.level,
    feedback,
    retryOf: source.src,
  });
  revalidatePath("/", "layout");
  return { id, error };
}

// ───────────────────────── Reading / listening practice log ─────────────────────────

export async function submitPractice(opts: {
  kind: "reading" | "listening";
  date: string;
  taskId: string;
  source: string;
  summary: string;
  understanding: number;
  minutes: number;
  words: { word: string; th: string; example: string }[];
}) {
  const date = safeDate(opts.date);
  await savePractice({
    date,
    kind: opts.kind,
    source: opts.source.slice(0, 300),
    summary: opts.summary.slice(0, 2000),
    understanding: Math.max(1, Math.min(5, Math.round(opts.understanding))),
    minutes: Math.max(1, Math.min(180, Math.round(opts.minutes))),
  });
  await addCustomWords(opts.words.filter((w) => w.word.trim()));
  await markDone(date, opts.taskId || opts.kind, opts.understanding);
  revalidatePath("/", "layout");
}

// ───────────────────────── Listening Ladder ─────────────────────────

export async function submitLadder(opts: {
  stage: number;
  date: string;
  choices: Record<string, string>;
  dictation: Record<string, string>;
}): Promise<{ result?: LadderResult; current?: number; error?: string }> {
  const progress = await getLadder();
  const n = Math.floor(opts.stage);
  if (!(n >= 1 && n <= LADDER_MAX)) return { error: "Unknown step" };
  if (n > progress.current) return { error: "ขั้นนี้ยังไม่ปลดล็อก" };

  const result = gradeAttempt(n, opts.choices, opts.dictation);
  if (!result) return { error: "Unknown step" };

  const date = safeDate(opts.date);
  const key = String(n);
  progress.best[key] = Math.max(progress.best[key] ?? 0, result.pct);
  progress.attempts.push({ stage: n, pct: result.pct, passed: result.passed, date, at: new Date().toISOString() });
  // Items missed this time are practised first next time; a pass clears the list.
  progress.missed[key] = result.passed ? [] : result.missed;
  if (result.passed && n === progress.current) progress.current = Math.min(LADDER_MAX + 1, n + 1);
  await saveLadder(progress);

  // Any full attempt counts as today's listening practice — repetition is the point.
  await markDone(date, "listening", Math.round(result.pct * 100));
  revalidatePath("/", "layout");
  return { result, current: progress.current };
}

// ───────────────────────── Career roadmap ─────────────────────────

const safeTask = (t: string | undefined) => (t && /^[a-z:]{1,20}$/.test(t) ? t : "unit");

async function unlockedStep(unitId: string, step: UnitStep): Promise<{ rm: RoadmapProgress } | { error: string }> {
  const rm = await getRoadmap();
  if (!rm) return { error: "ทำแบบทดสอบวัดระดับก่อน" };
  if (!findUnit(unitId) || !stepUnlocked(rm, unitId, step)) return { error: LOCKED };
  return { rm };
}

export async function completeUnitStep(opts: {
  unitId: string;
  step: "listen" | "shadow";
  date: string;
  taskId?: string;
}): Promise<{ error?: string }> {
  if (opts.step !== "listen" && opts.step !== "shadow") return { error: LOCKED };
  const r = await unlockedStep(opts.unitId, opts.step);
  if ("error" in r) return r;
  const date = safeDate(opts.date);
  await saveRoadmap(recordStep(r.rm, opts.unitId, opts.step, date));
  await markDone(date, safeTask(opts.taskId));
  revalidatePath("/", "layout");
  return {};
}

export async function submitFrameDrill(opts: {
  unitId: string;
  seed: string;
  date: string;
  answers: Record<string, string>;
  taskId?: string;
}): Promise<{ pct: number; items: { key: string; ok: boolean; score: number }[]; error?: string }> {
  const r = await unlockedStep(opts.unitId, "frames");
  if ("error" in r) return { pct: 0, items: [], ...r };
  const result = gradeFrameDrill(findUnit(opts.unitId)!, opts.seed, opts.answers);
  const date = safeDate(opts.date);
  await saveRoadmap(recordStep(r.rm, opts.unitId, "frames", date, result.pct));
  await markDone(date, safeTask(opts.taskId), Math.round(result.pct * 100));
  revalidatePath("/", "layout");
  return result;
}

export async function submitUnitQuiz(opts: {
  unitId: string;
  date: string;
  answers: Record<string, string>;
  taskId?: string;
}): Promise<{ pct: number; wrong: string[]; passed: boolean; error?: string }> {
  const r = await unlockedStep(opts.unitId, "quiz");
  if ("error" in r) return { pct: 0, wrong: [], passed: false, ...r };
  const unit = findUnit(opts.unitId)!;
  const { pct, wrong } = gradeUnitQuiz(unit, opts.answers);
  const date = safeDate(opts.date);
  const rm = recordStep(r.rm, unit.id, "quiz", date, pct);
  await saveRoadmap(rm);

  // Review (multiple choice) only takes choice items; dictation is re-practised inside the unit.
  const keys = unit.quiz.map((_, i) => `uq:${unit.id}#${i}`);
  await addMistakes(
    wrong.flatMap((key) => {
      const item = getItem(key);
      const given = opts.answers[key] ?? "";
      return item && item.options.length === 4 && given ? [{ source: `unit:${unit.id}`, key, q: item.q, correct: item.correct, given }] : [];
    }),
  );
  await removeMistakes(keys.filter((k) => !wrong.includes(k)));
  await markDone(date, safeTask(opts.taskId), Math.round(pct * 100));
  revalidatePath("/", "layout");
  return { pct, wrong, passed: pct >= STEP_PASS };
}

/** Grades writing and speaking with AI. Missing feedback (no key, error) leaves the section null. */
/** Bounded so a slow AI answer leaves the attempt pending-ai instead of outliving the request. */
const GATE_AI_REQUEST = { timeout: 120_000, maxRetries: 1 };

async function gradeProductive(attempt: GateAttempt): Promise<GateAttempt> {
  const form = findGateForm(attempt.formId);
  const stage = stageInfo(attempt.stage);
  if (!form || !stage) return attempt;
  const next: GateAttempt = { ...attempt, sections: { ...attempt.sections } };
  let calls = 0;
  await Promise.all(
    (["writing", "speaking"] as const).map(async (kind) => {
      if (next.sections[kind] !== null) return;
      const text = next[kind].text.trim();
      if (wordCount(text) < 3) {
        next.sections[kind] = 0; // nothing to grade
        return;
      }
      let feedback = next[kind].feedback;
      if (!feedback && AI_ENABLED) {
        try {
          calls++;
          feedback = await assess({ kind, prompt: form[kind].text, text, targetLevel: stage.endLevel }, GATE_AI_REQUEST);
        } catch (e) {
          console.error(`gate ${kind} assessment failed`, e);
        }
      }
      if (feedback) {
        next[kind] = { text, feedback };
        next.sections[kind] = Math.round(aiSectionPct(feedback.score, attempt.stage) * 100) / 100;
      }
    }),
  );
  if (calls) await bumpAiUsage(calls);
  const { overall, passed } = gateResult(next.sections);
  next.overall = overall;
  next.status = overall === null ? "pending-ai" : passed ? "passed" : "failed";
  return next;
}

export async function submitGate(opts: {
  attemptId: string;
  formId: string;
  date: string;
  answers: Record<string, string>;
  writing: string;
  speaking: string;
}): Promise<{ id?: string; error?: string }> {
  if (!/^[a-z0-9]{4,16}$/.test(opts.attemptId)) return { error: "Invalid attempt" };
  const rm = await getRoadmap();
  if (!rm) return { error: "ทำแบบทดสอบวัดระดับก่อน" };
  if (rm.gates.some((g) => g.id === opts.attemptId)) return { id: opts.attemptId }; // double submit / refresh

  const date = safeDate(opts.date);
  const can = canTakeGate(rm, date);
  if (!can.ok) return { error: LOCKED };
  const form = findGateForm(opts.formId);
  if (!form || form.stage !== rm.stage) return { error: "Unknown test form" };

  const objective = gradeGateObjective(form, opts.answers);
  const draft: GateAttempt = {
    id: opts.attemptId,
    stage: rm.stage,
    formId: form.id,
    date,
    at: new Date().toISOString(),
    status: "pending-ai",
    sections: { listening: objective.listening, reading: objective.reading, use: objective.use, writing: null, speaking: null },
    overall: null,
    missed: objective.missed,
    writing: { text: opts.writing.slice(0, 5000) },
    speaking: { text: opts.speaking.slice(0, 5000) },
  };
  // Save before grading: a slow or failed AI call must never lose the attempt, and a second
  // submit while grading runs finds this id and returns without grading again.
  await saveRoadmap(applyGate(rm, draft));

  await addMistakes(
    objective.missed.flatMap((key) => {
      const item = getItem(key);
      const given = opts.answers[key] ?? "";
      return item && item.options.length === 4 && given ? [{ source: `gate:${form.stage}`, key, q: item.q, correct: item.correct, given }] : [];
    }),
  );
  await markDone(date, "gate");

  const graded = await gradeProductive(draft);
  const fresh = await getRoadmap();
  if (fresh) await saveRoadmap(applyGate(fresh, graded));
  if (graded.overall !== null) await markDone(date, "gate", Math.round(graded.overall * 100));
  revalidatePath("/", "layout");
  return { id: draft.id };
}

export async function regradeGate(attemptId: string): Promise<{ error?: string }> {
  const rm = await getRoadmap();
  const attempt = rm?.gates.find((g) => g.id === attemptId);
  if (!rm || !attempt) return { error: "ไม่พบผลสอบนี้" };
  if (attempt.status !== "pending-ai") return {};
  const graded = await gradeProductive(attempt);
  if (graded.status === "pending-ai") return { error: "AI ยังตรวจไม่ได้ ลองใหม่อีกครั้งภายหลัง" };
  await saveRoadmap(applyGate(rm, graded));
  revalidatePath("/", "layout");
  return {};
}

export async function reportItem(key: string, note?: string): Promise<void> {
  const rm = await getRoadmap();
  if (!rm || !/^[\w:#.-]{1,60}$/.test(key)) return;
  rm.reports.push({ key, at: new Date().toISOString(), ...(note?.trim() ? { note: note.trim().slice(0, 500) } : {}) });
  await saveRoadmap(rm);
}

export async function restartCycleToday() {
  const profile = await getProfile();
  if (!profile) return;
  profile.planStart = today();
  await saveProfile(profile);
  revalidatePath("/", "layout");
}

