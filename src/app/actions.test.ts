import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Feedback, GateAttempt, RoadmapProgress, WorkEntry } from "@/lib/types";

const mem = new Map<string, unknown>();
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));
vi.mock("@/lib/db", () => ({
  getStore: async () => ({
    get: async (k: string) => (mem.has(k) ? structuredClone(mem.get(k)) : null),
    set: async (k: string, v: unknown) => void mem.set(k, structuredClone(v)),
    list: async (prefix: string) =>
      [...mem.entries()].filter(([k]) => k.startsWith(prefix)).map(([key, value]) => ({ key, value: structuredClone(value) })),
  }),
}));
const assess = vi.fn();
vi.mock("@/lib/ai", () => ({ AI_ENABLED: true, assess: (...a: unknown[]) => assess(...a) }));
vi.mock("@/content/roadmap", async (importOriginal) =>
  (await import("@/lib/roadmap.fixtures")).mockRoadmapContent(importOriginal as never),
);

const { submitGate, submitRetry, submitUnitQuiz } = await import("./actions");

const ALL = ["listen", "shadow", "frames", "use", "quiz"] as const;
const passedUnit = { done: [...ALL], best: { frames: 1, quiz: 1 }, passedAt: "2026-12-01" };

function seed(rm: Partial<RoadmapProgress> = {}) {
  mem.set("profile", {
    createdAt: "", planStart: "2026-12-01", cycle: 1, lastTestId: "", usedPassages: [], minutesPerDay: 45,
    skills: { use: 1, reading: 1, writing: 1, speaking: 1, listening: 1 },
  });
  mem.set("roadmap", {
    stage: 1, startStage: 1, gates: [], reports: [],
    units: { s1u01: passedUnit, s1u02: passedUnit, s1u03: passedUnit },
    ...rm,
  });
}
const stored = () => mem.get("roadmap") as RoadmapProgress;
const tick = () => new Promise((r) => setTimeout(r, 0));
const feedback = (score: number) => ({ score }) as Feedback;

const gateInput = (attemptId = "abcd1234") => ({
  attemptId,
  formId: "s1f1",
  date: "2026-12-02",
  answers: {},
  writing: "Dear Anna, I am the site manager. See you on Monday.",
  speaking: "Hello, my name is Niran and I am an engineer.",
});

beforeEach(() => {
  mem.clear();
  assess.mockReset();
});

describe("submitGate", () => {
  it("stores the attempt as pending-ai before the AI grading finishes", async () => {
    seed();
    assess.mockReturnValue(new Promise(() => {})); // AI never answers (timeout)
    void submitGate(gateInput());
    for (let i = 0; i < 20; i++) await tick();
    expect(stored().gates).toHaveLength(1);
    expect(stored().gates[0].status).toBe("pending-ai");
    expect(stored().stage).toBe(1);
    expect(stored().remedial).toBeUndefined();
  });

  it("records one attempt and grades once when submitted twice during grading", async () => {
    seed();
    const pending: ((f: Feedback) => void)[] = [];
    assess.mockImplementation(() => new Promise<Feedback>((r) => pending.push(r)));
    const first = submitGate(gateInput());
    for (let i = 0; i < 20; i++) await tick();
    expect(await submitGate(gateInput())).toEqual({ id: "abcd1234" });
    expect(assess).toHaveBeenCalledTimes(2); // writing + speaking of the first submit only
    pending.forEach((r) => r(feedback(2)));
    await first;
    expect(stored().gates).toHaveLength(1);
  });

  it("saves the graded result after the AI answers", async () => {
    seed();
    assess.mockResolvedValue(feedback(2));
    expect(await submitGate(gateInput())).toEqual({ id: "abcd1234" });
    const g: GateAttempt = stored().gates[0];
    expect(stored().gates).toHaveLength(1);
    expect(g.sections.writing).toBe(1);
    expect(g.status).toBe("failed"); // objective sections were left blank
    expect(stored().remedial?.stage).toBe(1);
  });
});

describe("submitUnitQuiz", () => {
  it("reports this attempt's result, not the unit's earlier pass", async () => {
    seed();
    const r = await submitUnitQuiz({ unitId: "s1u01", date: "2026-12-02", answers: {} });
    expect(r.pct).toBe(0);
    expect(r.passed).toBe(false);
  });
});

describe("submitRetry", () => {
  const speakingWork: WorkEntry = {
    id: "w1", kind: "speaking", date: "2026-12-02", at: "2026-12-02T09:00:00Z", promptId: "p1",
    promptText: "Describe your job.", text: "I am engineer.", level: "A2", feedback: feedback(1.8),
  };
  const answer = "Hello my name is Niran and I work at a data center.";
  // Everything a retry must leave alone (the AI usage counter is expected to tick).
  const nonWork = () => [...mem.entries()].filter(([k]) => !k.startsWith("work:") && !k.startsWith("ai:usage"));

  it("saves a retry that counts for nothing", async () => {
    seed();
    mem.set("work:w1", speakingWork);
    const before = structuredClone(nonWork());
    assess.mockResolvedValue(feedback(2.4));
    const r = await submitRetry({ src: "work:w1", date: "2026-12-03", text: answer });
    expect(r.error).toBeUndefined();
    expect(mem.get(`work:${r.id}`)).toMatchObject({
      retryOf: "work:w1", kind: "speaking", promptText: "Describe your job.", level: "A2", text: answer,
    });
    expect(nonWork()).toEqual(before); // roadmap, profile and day logs untouched
    expect(assess.mock.calls[0][0]).toMatchObject({
      kind: "speaking", prompt: "Describe your job.", targetLevel: "A2",
      previous: { text: "I am engineer.", feedback: feedback(1.8) },
    });
  });

  it("refuses an unknown source and short answers", async () => {
    seed();
    expect(await submitRetry({ src: "work:nope", date: "2026-12-03", text: answer })).toEqual({ error: "ไม่พบงานต้นฉบับ" });
    expect(await submitRetry({ src: "../x", date: "2026-12-03", text: answer })).toEqual({ error: "ไม่พบงานต้นฉบับ" });
    mem.set("work:w1", speakingWork);
    expect((await submitRetry({ src: "work:w1", date: "2026-12-03", text: "too short" })).error).toBeTruthy();
    expect(assess).not.toHaveBeenCalled();
  });

  it("saves the retry without feedback when the AI fails", async () => {
    seed();
    mem.set("work:w1", speakingWork);
    assess.mockRejectedValue(new Error("down"));
    const r = await submitRetry({ src: "work:w1", date: "2026-12-03", text: answer });
    expect(r.id).toBeTruthy();
    expect(r.error).toBeTruthy();
    expect((mem.get(`work:${r.id}`) as WorkEntry).feedback).toBeUndefined();
  });
});
