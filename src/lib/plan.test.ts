import { describe, expect, it, vi } from "vitest";
import { FIX_UNITS } from "./roadmap.fixtures";
import { addDays } from "./date";
import { dayPlan, legacyDayPlan, roadmapDayPlan, unitNewWords } from "./plan";
import { applyGate, newRoadmap } from "./roadmap";
import type { Profile, RoadmapProgress } from "./types";

vi.mock("@/content/roadmap", async (importOriginal) =>
  (await import("./roadmap.fixtures")).mockRoadmapContent(importOriginal as never),
);

const START = "2026-12-01";
const profile = (minutesPerDay = 45): Profile => ({
  createdAt: "", planStart: START, cycle: 1, lastTestId: "", usedPassages: [], minutesPerDay,
  skills: { use: 1, reading: 1, writing: 1, speaking: 1, listening: 1 },
});
const ids = (rm: RoadmapProgress | null | undefined, date = START, minutes = 45) =>
  dayPlan(profile(minutes), date, rm)!.tasks.map((t) => t.id);

function allPassed(): RoadmapProgress {
  const rm = newRoadmap();
  for (const u of FIX_UNITS.filter((x) => x.stage === 1)) {
    rm.units[u.id] = { done: ["listen", "shadow", "frames", "use", "quiz"], best: {}, passedAt: START };
  }
  return rm;
}

describe("dayPlan fallback", () => {
  it("uses the legacy plan without a roadmap", () => {
    expect(dayPlan(profile(), START)).toEqual(legacyDayPlan(profile(), START));
    expect(ids(undefined)).toContain("listening");
    expect(ids(undefined).some((id) => id.startsWith("grammar:"))).toBe(true);
  });
  it("uses the legacy plan for a stage without content", () => {
    expect(dayPlan(profile(), START, { ...newRoadmap(), stage: 6 })).toEqual(legacyDayPlan(profile(), START));
  });
});

describe("roadmap day plan", () => {
  it("gives a fresh learner listening, the unit and vocabulary", () => {
    expect(ids(newRoadmap())).toEqual(["listening", "unit", "vocab"]);
    const unit = dayPlan(profile(), START, newRoadmap())!.tasks[1];
    expect(unit.href).toBe(`/roadmap/unit/s1u01?step=listen&d=${START}`);
    expect(unit.kind).toBe("unit");
  });

  it("puts the remedial task second while a remedial plan is open", () => {
    const rm = applyGate(allPassed(), {
      id: "a", stage: 1, formId: "s1f1", date: START, at: "", status: "failed",
      sections: { listening: 0.8, reading: 0.8, use: 0.5, writing: 0.8, speaking: 0.8 },
      overall: 0.74, missed: ["gt:s1f1:use#0"], writing: { text: "" }, speaking: { text: "" },
    });
    const t = dayPlan(profile(), START, rm)!.tasks[1];
    expect(t.id).toBe("remedial");
    expect(t.href).toBe(`/roadmap/unit/s1u01?step=frames&d=${START}&t=remedial`);
  });

  it("skips remedial tasks for units that no longer exist", () => {
    const rm = applyGate(allPassed(), {
      id: "a", stage: 1, formId: "s1f1", date: START, at: "", status: "failed",
      sections: { listening: 0.8, reading: 0.8, use: 0.5, writing: 0.8, speaking: 0.8 },
      overall: 0.74, missed: ["gt:s1f1:use#0"], writing: { text: "" }, speaking: { text: "" },
    });
    rm.remedial = { ...rm.remedial!, tasks: ["s1u99:listen", ...rm.remedial!.tasks] };
    const t = dayPlan(profile(), START, rm)!.tasks[1];
    expect(t.href).toBe(`/roadmap/unit/s1u01?step=frames&d=${START}&t=remedial`);
  });

  it("offers the gate test once every unit is passed", () => {
    const t = dayPlan(profile(), START, allPassed())!.tasks[1];
    expect(t.id).toBe("gate");
    expect(t.href).toBe(`/roadmap/gate?d=${START}`);
  });

  it("adds review of passed units when there is time", () => {
    const rm = { ...allPassed() };
    delete rm.units["s1u03"];
    const tasks = ids(rm, addDays(START, 1), 90); // day 2 (even)
    expect(tasks).toEqual(["listening", "unit", "vocab", "unit:review", "unit:use"]);
  });

  it("uses day 7 for fixing mistakes", () => {
    const rm = { ...allPassed() };
    delete rm.units["s1u03"];
    expect(ids(rm, addDays(START, 6), 90)).toEqual(["listening", "unit", "vocab", "review"]);
  });

  it("keeps only listening and the main task on a 30-minute day", () => {
    expect(ids(newRoadmap(), START, 30)).toEqual(["listening", "unit"]);
  });

  it("puts the 3-monthly reassessment first after 84 days", () => {
    expect(ids(newRoadmap(), addDays(START, 84), 45)[0]).toBe("reassess");
  });

  it("is used directly by roadmapDayPlan", () => {
    expect(roadmapDayPlan(profile(), newRoadmap(), START).tasks.map((t) => t.id)).toEqual(["listening", "unit", "vocab"]);
  });
});

describe("unitNewWords", () => {
  it("returns current-unit words not yet in SRS, at most 8", () => {
    const words = unitNewWords(newRoadmap(), {});
    expect(words.map((w) => w.id)).toEqual(["u:s1u01#0"]);
    expect(unitNewWords(newRoadmap(), { "u:s1u01#0": { id: "u:s1u01#0", box: 0, due: START } })).toEqual([]);
  });
  it("keeps words of units passed before all their words reached SRS", () => {
    const rm = newRoadmap();
    rm.units.s1u01 = { done: ["listen", "shadow", "frames", "use", "quiz"], best: {}, passedAt: START };
    expect(unitNewWords(rm, {}).map((w) => w.id)).toEqual(["u:s1u01#0", "u:s1u02#0"]);
  });
  it("still gives words while the gate or remedial is open", () => {
    expect(unitNewWords(allPassed(), {}).map((w) => w.id)).toEqual(["u:s1u01#0", "u:s1u02#0", "u:s1u03#0"]);
  });
  it("caps the list", () => {
    const many = { ...FIX_UNITS[0], words: Array.from({ length: 20 }, (_, i) => ({ word: `w${i}`, pos: "n", th: "t", example: "e" })) };
    FIX_UNITS[0] = many;
    try {
      expect(unitNewWords(newRoadmap(), {})).toHaveLength(8);
      expect(unitNewWords(newRoadmap(), {}, 3)).toHaveLength(3);
    } finally {
      FIX_UNITS[0] = { ...many, words: many.words.slice(0, 1) };
    }
  });
});
