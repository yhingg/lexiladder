import "server-only";
import { findGateForm, stageInfo } from "@/content/roadmap";
import type { Level } from "./cefr";
import { getRoadmap, getTest, getWork } from "./store";
import type { Feedback } from "./types";

/** What a speaking retry practises again: the original question, the first answer and its advice. */
export type RetrySource = {
  src: string;
  kind: "work" | "test" | "gate";
  promptText: string;
  firstText: string;
  firstFeedback?: Feedback;
  level: Level;
  backHref: string;
};

const SRC = /^(work|test|gate):([\w-]{1,80})$/;

export function isRetrySrc(src: unknown): src is string {
  return typeof src === "string" && SRC.test(src);
}

/** Resolves `work:<id>`, `test:<id>` or `gate:<attemptId>` to its speaking part; null when there is none. */
export async function resolveRetrySource(src: string): Promise<RetrySource | null> {
  const m = SRC.exec(src);
  if (!m) return null;
  const [, kind, id] = m as unknown as [string, RetrySource["kind"], string];

  if (kind === "work") {
    const w = await getWork(id);
    if (!w || w.kind !== "speaking" || w.retryOf) return null;
    return { src, kind, promptText: w.promptText, firstText: w.text, firstFeedback: w.feedback, level: w.level, backHref: `/work/${id}` };
  }

  if (kind === "test") {
    const t = await getTest(id);
    if (!t?.speaking) return null;
    const l = t.skills.speaking.level;
    return {
      src, kind,
      promptText: t.speaking.prompt,
      firstText: t.speaking.transcript,
      firstFeedback: t.speaking.feedback,
      level: l === "Pre-A1" ? "A1" : l,
      backHref: `/test/result/${id}`,
    };
  }

  const attempt = (await getRoadmap())?.gates.find((g) => g.id === id);
  const form = attempt ? findGateForm(attempt.formId) : undefined;
  const stage = attempt ? stageInfo(attempt.stage) : undefined;
  if (!attempt || !form || !stage) return null;
  return {
    src, kind,
    promptText: form.speaking.text,
    firstText: attempt.speaking.text,
    firstFeedback: attempt.speaking.feedback,
    level: stage.endLevel,
    backHref: `/roadmap/gate/${id}`,
  };
}
