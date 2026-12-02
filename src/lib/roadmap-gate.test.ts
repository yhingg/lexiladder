import { describe, expect, it, vi } from "vitest";
import { FIX_FORMS, FIX_UNITS } from "./roadmap.fixtures";
import {
  aiSectionPct,
  applyGate,
  buildRemedial,
  canTakeGate,
  gateResult,
  gradeGateObjective,
  liveRemedialTasks,
  newRoadmap,
  pickGateForm,
  recordStep,
  remedialReady,
} from "./roadmap";
import type { GateAttempt, GateSection, RoadmapProgress } from "./types";

vi.mock("@/content/roadmap", async (importOriginal) =>
  (await import("./roadmap.fixtures")).mockRoadmapContent(importOriginal as never),
);

const D = "2026-12-02";
const stage1 = FIX_UNITS.filter((u) => u.stage === 1);
const f1 = FIX_FORMS[0];

function allPassed(): RoadmapProgress {
  const rm = newRoadmap();
  for (const u of stage1) rm.units[u.id] = { done: ["listen", "shadow", "frames", "use", "quiz"], best: {}, passedAt: D };
  return rm;
}

const sections = (v: Partial<Record<GateSection, number | null>> = {}): Record<GateSection, number | null> => ({
  listening: 0.8, reading: 0.8, use: 0.8, writing: 0.8, speaking: 0.8, ...v,
});

function attempt(over: Partial<GateAttempt> = {}): GateAttempt {
  return {
    id: "a1", stage: 1, formId: f1.id, date: D, at: `${D}T10:00:00Z`, status: "failed",
    sections: sections(), overall: 0.8, missed: [], writing: { text: "" }, speaking: { text: "" }, ...over,
  };
}

/** Answers for every objective item of a form, all correct. */
function perfect(formId = f1.id) {
  const f = FIX_FORMS.find((x) => x.id === formId)!;
  const a: Record<string, string> = {};
  f.listening.questions.forEach((q, i) => (a[`gt:${f.id}:listening#${i}`] = q.options[0]));
  f.listening.dictation.forEach((d, i) => (a[`gt:${f.id}:dict#${i}`] = d.audio));
  f.reading.questions.forEach((q, i) => (a[`gt:${f.id}:reading#${i}`] = q.options[0]));
  f.use.forEach((q, i) => (a[`gt:${f.id}:use#${i}`] = q.options[0]));
  return a;
}

describe("canTakeGate", () => {
  it("waits for every unit to be passed", () => expect(canTakeGate(newRoadmap(), D)).toEqual({ ok: false, reason: "units" }));
  it("reports a stage without content", () => expect(canTakeGate({ ...newRoadmap(), stage: 6 }, D)).toEqual({ ok: false, reason: "no-content" }));
  it("waits for a pending AI grade", () => {
    const rm = { ...allPassed(), gates: [attempt({ status: "pending-ai" })] };
    expect(canTakeGate(rm, D)).toEqual({ ok: false, reason: "pending" });
  });
  it("waits for the remedial plan", () => {
    const rm = applyGate(allPassed(), attempt({ missed: [`gt:${f1.id}:reading#0`], sections: sections({ reading: 0.5 }) }));
    expect(canTakeGate(rm, D)).toEqual({ ok: false, reason: "remedial" });
  });
  it("opens when every unit is passed", () => expect(canTakeGate(allPassed(), D)).toEqual({ ok: true }));
  it("ignores a pending attempt whose test form no longer exists", () => {
    const rm = { ...allPassed(), gates: [attempt({ status: "pending-ai", formId: "s1f9" })] };
    expect(canTakeGate(rm, D)).toEqual({ ok: true });
  });
});

describe("pickGateForm", () => {
  it("picks the least-used form", () => {
    const rm = { ...allPassed(), gates: [attempt()] };
    expect(pickGateForm(rm)?.id).toBe("s1f2");
  });
  it("picks the first form when none was used", () => expect(pickGateForm(allPassed())?.id).toBe("s1f1"));
  it("returns null for a stage without forms", () => expect(pickGateForm({ ...newRoadmap(), stage: 6 })).toBeNull());
});

describe("gradeGateObjective", () => {
  it("scores a perfect paper as 100% with nothing missed", () => {
    expect(gradeGateObjective(f1, perfect())).toEqual({ listening: 1, reading: 1, use: 1, missed: [] });
  });
  it("lists a wrong reading answer as missed", () => {
    const r = gradeGateObjective(f1, { ...perfect(), [`gt:${f1.id}:reading#1`]: "wrong a" });
    expect(r.reading).toBe(0.5);
    expect(r.missed).toEqual([`gt:${f1.id}:reading#1`]);
  });
  it("gives partial listening credit for dictation and misses it below 80%", () => {
    const r = gradeGateObjective(f1, { ...perfect(), [`gt:${f1.id}:dict#0`]: "nice" });
    expect(r.listening).toBeGreaterThan(2 / 3);
    expect(r.listening).toBeLessThan(1);
    expect(r.missed).toEqual([`gt:${f1.id}:dict#0`]);
  });
});

describe("aiSectionPct", () => {
  it("scales against the stage target", () => {
    expect(aiSectionPct(1.5, 1)).toBe(0.75);
    expect(aiSectionPct(3, 1)).toBe(1);
    expect(aiSectionPct(-1, 1)).toBe(0);
  });
});

describe("gateResult", () => {
  it("passes at 80% everywhere", () => expect(gateResult(sections())).toEqual({ overall: 0.8, passed: true }));
  it("does not pass with one section under 60%", () => {
    const r = gateResult(sections({ writing: 0.55, listening: 0.9, reading: 0.9, use: 0.9, speaking: 0.85 }));
    expect(r.overall).toBeCloseTo(0.82);
    expect(r.passed).toBe(false);
  });
  it("does not pass below 75% overall", () => expect(gateResult(sections({ listening: 0.7, reading: 0.7, use: 0.7, writing: 0.7, speaking: 0.7 })).passed).toBe(false));
  it("waits when a section is not graded", () => expect(gateResult(sections({ speaking: null }))).toEqual({ overall: null, passed: false }));
});

describe("buildRemedial", () => {
  it("targets weak skills and the units behind missed items", () => {
    const a = attempt({
      sections: sections({ listening: 0.5, reading: 0.5 }),
      missed: [`gt:${f1.id}:reading#0`, `gt:${f1.id}:reading#1`, `gt:${f1.id}:listening#0`],
    });
    const r = buildRemedial(f1, a, D);
    expect(r).toMatchObject({ stage: 1, from: D, until: "2026-12-16", done: [] });
    expect(r.skills).toEqual(["listening", "reading"]);
    expect(r.units).toEqual(["s1u02", "s1u01"]); // s1u02 missed twice
    expect(r.tasks).toEqual(["s1u02:quiz", "s1u01:listen", "s1u01:shadow"]);
  });
  it("maps a use mistake to frames and quiz", () => {
    const r = buildRemedial(f1, attempt({ sections: sections({ use: 0.5 }), missed: [`gt:${f1.id}:use#1`] }), D);
    expect(r.tasks).toEqual(["s1u03:frames", "s1u03:quiz"]);
  });
  it("adds the use step when writing or speaking is weak", () => {
    const r = buildRemedial(f1, attempt({ sections: sections({ writing: 0.5 }), missed: [`gt:${f1.id}:use#0`] }), D);
    expect(r.tasks).toEqual(["s1u01:frames", "s1u01:use", "s1u01:quiz"]);
  });
  it("uses every unit's use step when only writing or speaking is weak", () => {
    const r = buildRemedial(f1, attempt({ sections: sections({ speaking: 0.4 }), missed: [] }), D);
    expect(r.skills).toEqual(["speaking"]);
    expect(r.units).toEqual(stage1.map((u) => u.id));
    expect(r.tasks).toEqual(stage1.map((u) => `${u.id}:use`));
  });
  it("caps the task list at 20", () => {
    const missed = Array.from({ length: 30 }, (_, i) => `gt:${f1.id}:use#${i % 2}`);
    expect(buildRemedial(f1, attempt({ missed }), D).tasks.length).toBeLessThanOrEqual(20);
  });
});

describe("applyGate", () => {
  it("moves up a stage on a pass and clears the remedial plan", () => {
    const failed = applyGate(allPassed(), attempt({ id: "x", missed: [`gt:${f1.id}:use#0`], sections: sections({ use: 0.5 }) }));
    const rm = applyGate(failed, attempt({ id: "a2", status: "passed" }));
    expect(rm.stage).toBe(2);
    expect(rm.remedial).toBeUndefined();
    expect(rm.gates.map((g) => g.id)).toEqual(["x", "a2"]);
  });
  it("creates a remedial plan on a fail", () => {
    const rm = applyGate(allPassed(), attempt({ missed: [`gt:${f1.id}:use#0`], sections: sections({ use: 0.5 }) }));
    expect(rm.stage).toBe(1);
    expect(rm.remedial?.until).toBe("2026-12-16");
    expect(rm.remedial?.tasks).toEqual(["s1u01:frames", "s1u01:quiz"]);
  });
  it("records a pending attempt without changing stage or remedial", () => {
    const base = allPassed();
    const rm = applyGate(base, attempt({ status: "pending-ai", sections: sections({ writing: null, speaking: null }), overall: null }));
    expect(rm.stage).toBe(1);
    expect(rm.remedial).toBeUndefined();
    expect(rm.gates).toHaveLength(1);
  });
  it("replaces an attempt with the same id", () => {
    const once = applyGate(allPassed(), attempt({ status: "pending-ai" }));
    const twice = applyGate(once, attempt({ status: "passed" }));
    expect(twice.gates).toHaveLength(1);
    expect(twice.gates[0].status).toBe("passed");
    expect(applyGate(twice, attempt({ status: "passed" })).stage).toBe(2); // idempotent
  });
  it("never goes past stage 7", () => {
    const rm = applyGate({ ...allPassed(), stage: 6 }, attempt({ stage: 6, status: "passed" }));
    expect(rm.stage).toBe(7);
    expect(applyGate(rm, attempt({ id: "b", stage: 7, status: "passed" })).stage).toBe(7);
  });
});

describe("remedialReady", () => {
  const rm = applyGate(allPassed(), attempt({ missed: [`gt:${f1.id}:use#0`], sections: sections({ use: 0.5 }) }));
  const finished = recordStep(recordStep(rm, "s1u01", "frames", D, 1), "s1u01", "quiz", D, 1);
  it("is false before the end date", () => expect(remedialReady(finished, "2026-12-15")).toBe(false));
  it("is false while tasks remain", () => expect(remedialReady(rm, "2026-12-16")).toBe(false));
  it("is true when the time is up and every task is done", () => expect(remedialReady(finished, "2026-12-16")).toBe(true));
  it("ignores tasks for units that no longer exist", () => {
    const stale = { ...finished, remedial: { ...finished.remedial!, tasks: [...finished.remedial!.tasks, "s1u99:quiz"] } };
    expect(remedialReady(stale, "2026-12-16")).toBe(true);
    expect(liveRemedialTasks(stale.remedial!)).toEqual(finished.remedial!.tasks);
  });
});
