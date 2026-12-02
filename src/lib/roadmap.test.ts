import { describe, expect, it, vi } from "vitest";
import { FIX_UNITS } from "./roadmap.fixtures";
import {
  canFinishListen,
  earlierStageUnits,
  buildFrameDrill,
  currentUnit,
  estimateNextStage,
  gradeFrameDrill,
  gradeUnitQuiz,
  newRoadmap,
  nextStep,
  passedUnits,
  recordStep,
  shadowMatch,
  startRoadmapStage,
  stepUnlocked,
  unitUnlocked,
} from "./roadmap";
import type { RoadmapProgress } from "./types";

vi.mock("@/content/roadmap", async (importOriginal) =>
  (await import("./roadmap.fixtures")).mockRoadmapContent(importOriginal as never),
);

const skills = (speaking: number, listening: number) => ({ use: 3, reading: 3, writing: 3, speaking, listening });
const D = "2026-12-02";
const [u1, u2] = FIX_UNITS;

function passUnit(rm: RoadmapProgress, id: string): RoadmapProgress {
  let r = rm;
  for (const step of ["listen", "shadow"] as const) r = recordStep(r, id, step, D);
  r = recordStep(r, id, "frames", D, 1);
  r = recordStep(r, id, "use", D);
  return recordStep(r, id, "quiz", D, 1);
}

describe("startRoadmapStage", () => {
  it("defaults to stage 1 without a placement", () => expect(startRoadmapStage(undefined)).toBe(1));
  it("uses the lower of speaking and listening", () => expect(startRoadmapStage(skills(0.9, 3))).toBe(1));
  it("puts an A2 learner in stage 2", () => expect(startRoadmapStage(skills(2.0, 2.2))).toBe(2));
  it("puts a B1 learner in stage 3", () => expect(startRoadmapStage(skills(3.4, 4))).toBe(3));
  it("never starts above stage 3", () => expect(startRoadmapStage(skills(5, 5))).toBe(3));
});

describe("unit unlocks", () => {
  const rm = newRoadmap();
  it("opens the first unit of the current stage", () => expect(unitUnlocked(rm, u1.id)).toBe(true));
  it("locks the second unit until the first is passed", () => {
    expect(unitUnlocked(rm, u2.id)).toBe(false);
    expect(unitUnlocked(passUnit(rm, u1.id), u2.id)).toBe(true);
  });
  it("opens every unit of earlier stages", () => {
    const r2 = { ...rm, stage: 2 };
    expect(FIX_UNITS.filter((u) => u.stage === 1).every((u) => unitUnlocked(r2, u.id))).toBe(true);
  });
  it("locks units of later stages", () => expect(unitUnlocked(rm, "s2u01")).toBe(false));
  it("rejects unknown ids", () => expect(unitUnlocked(rm, "nope")).toBe(false));
});

describe("step order", () => {
  const rm = newRoadmap();
  it("locks shadow until listen is done", () => {
    expect(stepUnlocked(rm, u1.id, "listen")).toBe(true);
    expect(stepUnlocked(rm, u1.id, "shadow")).toBe(false);
    expect(stepUnlocked(recordStep(rm, u1.id, "listen", D), u1.id, "shadow")).toBe(true);
  });
  it("locks use until frames scored at least 80%", () => {
    let r = recordStep(recordStep(rm, u1.id, "listen", D), u1.id, "shadow", D);
    r = recordStep(r, u1.id, "frames", D, 0.7);
    expect(stepUnlocked(r, u1.id, "use")).toBe(false);
    expect(stepUnlocked(recordStep(r, u1.id, "frames", D, 0.8), u1.id, "use")).toBe(true);
  });
  it("locks every step of a locked unit", () => expect(stepUnlocked(rm, u2.id, "listen")).toBe(false));
  it("reports the next step", () => {
    expect(nextStep(rm, u1.id)).toBe("listen");
    expect(nextStep(recordStep(rm, u1.id, "listen", D), u1.id)).toBe("shadow");
    expect(nextStep(passUnit(rm, u1.id), u1.id)).toBeNull();
  });
});

describe("recordStep", () => {
  const rm = newRoadmap();
  it("keeps a frames score below 80% as best only", () => {
    const r = recordStep(rm, u1.id, "frames", D, 0.79);
    expect(r.units[u1.id].done).not.toContain("frames");
    expect(r.units[u1.id].best.frames).toBe(0.79);
  });
  it("marks frames done at 80%", () => expect(recordStep(rm, u1.id, "frames", D, 0.8).units[u1.id].done).toContain("frames"));
  it("passes the unit when the quiz reaches 80%", () => {
    const r = recordStep(rm, u1.id, "quiz", D, 0.85);
    expect(r.units[u1.id].done).toContain("quiz");
    expect(r.units[u1.id].passedAt).toBe(D);
  });
  it("records a step once", () => {
    const r = recordStep(recordStep(rm, u1.id, "listen", D), u1.id, "listen", D);
    expect(r.units[u1.id].done).toEqual(["listen"]);
  });
  it("does not mutate the input", () => {
    recordStep(rm, u1.id, "listen", D);
    expect(rm.units).toEqual({});
  });
  it("ticks off a remedial task", () => {
    const r: RoadmapProgress = {
      ...rm,
      remedial: { stage: 1, from: D, until: "2026-12-16", skills: ["listening"], units: [u1.id], tasks: [`${u1.id}:listen`], done: [] },
    };
    expect(recordStep(r, u1.id, "listen", D).remedial?.done).toEqual([`${u1.id}:listen`]);
  });
});

describe("currentUnit and passedUnits", () => {
  const rm = newRoadmap();
  it("returns the first unit not yet passed", () => {
    expect(currentUnit(rm)?.id).toBe(u1.id);
    expect(currentUnit(passUnit(rm, u1.id))?.id).toBe(u2.id);
  });
  it("returns null for a stage without content", () => expect(currentUnit({ ...rm, stage: 6 })).toBeNull());
  it("lists passed units and ignores unknown ids", () => {
    const r = passUnit(rm, u1.id);
    r.units["s9u99"] = { done: ["quiz"], best: {}, passedAt: D };
    expect(passedUnits(r).map((u) => u.id)).toEqual([u1.id]);
  });
});

describe("answer matching", () => {
  it("matches shadowing loosely", () => {
    expect(shadowMatch("Could you say that again?", "could you say that again")).toBe(true);
    expect(shadowMatch("Could you say that again?", "say again")).toBe(false);
  });

  it("builds a deterministic frame drill from the seed", () => {
    const a = buildFrameDrill(u1, "seed1");
    expect(a).toHaveLength(6); // all 6 examples, fewer than the default 12
    expect(buildFrameDrill(u1, "seed1")).toEqual(a);
    expect(buildFrameDrill(u1, "seed1", 2)).toHaveLength(2);
    const first = a.find((i) => i.key === "0.0")!;
    expect(first).toMatchObject({ th: "ฉันชื่อสมชาย", pattern: "I'm ___.", target: "I'm Somchai." });
  });

  it("grades a perfect frame drill as 100%", () => {
    const items = buildFrameDrill(u1, "s");
    const answers = Object.fromEntries(items.map((i) => [i.key, i.target]));
    const r = gradeFrameDrill(u1, "s", answers);
    expect(r.pct).toBe(1);
    expect(r.items.every((i) => i.ok)).toBe(true);
  });

  it("accepts typed contractions in the frame drill", () => {
    const items = buildFrameDrill(u1, "s");
    const answers = Object.fromEntries(items.map((i) => [i.key, i.target.replace("I'm", "I am")]));
    expect(gradeFrameDrill(u1, "s", answers).pct).toBe(1);
  });

  it("counts a missing frame answer as wrong", () => {
    const r = gradeFrameDrill(u1, "s", {});
    expect(r.pct).toBe(0);
    expect(r.items.every((i) => !i.ok)).toBe(true);
  });

  it("grades the unit quiz", () => {
    const r = gradeUnitQuiz(u1, {
      [`uq:${u1.id}#0`]: "site engineer",
      [`uq:${u1.id}#1`]: "Me",
      [`uq:${u1.id}#2`]: "could you say that again",
    });
    expect(r.wrong).toEqual([`uq:${u1.id}#1`]);
    expect(r.pct).toBeCloseTo(2 / 3);
  });

  it("marks a poor dictation as wrong", () => {
    const r = gradeUnitQuiz(u1, { [`uq:${u1.id}#2`]: "say" });
    expect(r.wrong).toContain(`uq:${u1.id}#2`);
  });
});

describe("estimateNextStage", () => {
  const at = (rm: RoadmapProgress, id: string, date: string): RoadmapProgress => ({
    ...rm,
    units: { ...rm.units, [id]: { done: ["quiz"], best: {}, passedAt: date } },
  });
  it("needs two passed units to measure a pace", () => {
    expect(estimateNextStage(at(newRoadmap(), "s1u01", "2026-12-01"), "2026-12-06")).toBeNull();
  });
  it("projects the remaining units at the measured pace", () => {
    const rm = at(at(newRoadmap(), "s1u01", "2026-12-01"), "s1u02", "2026-12-05");
    expect(estimateNextStage(rm, "2026-12-06")).toBe("2026-12-10");
  });
});

describe("canFinishListen", () => {
  it("needs every line heard the first time", () => expect(canFinishListen({ heard: 3, total: 4, stepDone: false, taskId: "unit" })).toBe(false));
  it("lets a finished step be skipped on review", () => expect(canFinishListen({ heard: 0, total: 4, stepDone: true, taskId: "unit" })).toBe(true));
  it("always needs every line heard for a remedial task", () => {
    expect(canFinishListen({ heard: 0, total: 4, stepDone: true, taskId: "remedial" })).toBe(false);
    expect(canFinishListen({ heard: 4, total: 4, stepDone: true, taskId: "remedial" })).toBe(true);
  });
});

describe("earlierStageUnits", () => {
  it("is empty in the start stage", () => expect(earlierStageUnits(newRoadmap())).toEqual([]));
  it("lists the units of every earlier stage for review", () => {
    expect(earlierStageUnits({ ...newRoadmap(), stage: 2 }).map((u) => u.id)).toEqual(["s1u01", "s1u02", "s1u03"]);
    expect(earlierStageUnits({ ...newRoadmap(), stage: 7 }).map((u) => u.id)).toEqual(["s1u01", "s1u02", "s1u03", "s2u01"]);
  });
});
