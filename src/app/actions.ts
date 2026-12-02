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
  getLadder,
  getProfile,
  gradeCard,
  markDone,
  removeMistakes,
  saveCheckpoint,
  saveLadder,
  savePractice,
  saveProfile,
  saveTest,
  saveWork,
} from "@/lib/store";
import { cyclePosition, skillLevels } from "@/lib/plan";
import { gradeAttempt, LADDER_MAX, type LadderResult } from "@/lib/ladder";
import { findPrompt } from "@/content/prompts";
import { PLACEMENT_SPEAKING_PROMPT, PLACEMENT_WRITING_PROMPT } from "@/content/placement";
import type { Feedback, SkillResult, TestResult } from "@/lib/types";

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
  const prompt = findPrompt(opts.promptId);
  if (!prompt) return { error: "Unknown prompt" };
  const text = opts.text.trim();
  if (wordCount(text) < 5) return { error: "Please write (or say) a bit more first." };

  const profile = await getProfile();
  const level: Level = profile ? skillLevels(profile)[opts.kind] : prompt.level;

  let feedback: Feedback | undefined;
  let error: string | undefined;
  if (AI_ENABLED) {
    try {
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

export async function restartCycleToday() {
  const profile = await getProfile();
  if (!profile) return;
  profile.planStart = today();
  await saveProfile(profile);
  revalidatePath("/", "layout");
}

