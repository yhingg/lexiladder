import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Feedback, GateAttempt, RoadmapProgress } from "@/lib/types";

const mem = new Map<string, unknown>();
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));
vi.mock("@/lib/db", () => ({
  getStore: async () => ({
    get: async (k: string) => (mem.has(k) ? structuredClone(mem.get(k)) : null),
    set: async (k: string, v: unknown) => void mem.set(k, structuredClone(v)),
    list: async () => [],
  }),
}));
const assess = vi.fn();
vi.mock("@/lib/ai", () => ({ AI_ENABLED: true, assess: (...a: unknown[]) => assess(...a) }));
vi.mock("@/content/roadmap", async (importOriginal) =>
  (await import("@/lib/roadmap.fixtures")).mockRoadmapContent(importOriginal as never),
);

const { submitGate, submitUnitQuiz } = await import("./actions");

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
