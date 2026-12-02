import { describe, expect, it } from "vitest";
import { findUnit, GATE_FORMS, STAGES, UNITS } from "./index";
import type { GateQuestion } from "./types";

function distinctOptions(options: string[]) {
  expect(options).toHaveLength(4);
  options.forEach((o) => expect(o.trim()).not.toBe(""));
  expect(new Set(options).size).toBe(4);
}

describe("stages", () => {
  it("has 6 stages numbered 1–6", () => {
    expect(STAGES).toHaveLength(6);
    expect(STAGES.map((s) => s.n)).toEqual([1, 2, 3, 4, 5, 6]);
  });
});

describe("units", () => {
  it("have unique, well-formed ids", () => {
    const ids = UNITS.map((u) => u.id);
    expect(new Set(ids).size).toBe(ids.length);
    ids.forEach((id) => expect(id).toMatch(/^s\du\d{2}$/));
  });

  for (const u of UNITS) {
    describe(u.id, () => {
      it("has 8–12 frames with ___ slots and 3–5 examples", () => {
        expect(u.frames.length).toBeGreaterThanOrEqual(8);
        expect(u.frames.length).toBeLessThanOrEqual(12);
        for (const f of u.frames) {
          expect(f.en).toContain("___");
          expect(f.examples.length).toBeGreaterThanOrEqual(3);
          expect(f.examples.length).toBeLessThanOrEqual(5);
        }
      });
      it("has 15–25 words", () => {
        expect(u.words.length).toBeGreaterThanOrEqual(15);
        expect(u.words.length).toBeLessThanOrEqual(25);
      });
      it("has 1–2 dialogues of 4–12 lines", () => {
        expect(u.dialogues.length).toBeGreaterThanOrEqual(1);
        expect(u.dialogues.length).toBeLessThanOrEqual(2);
        for (const d of u.dialogues) {
          expect(d.lines.length).toBeGreaterThanOrEqual(4);
          expect(d.lines.length).toBeLessThanOrEqual(12);
        }
      });
      it("has a 10–15 item quiz with ≥2 dictation and ≥4 audio choice items", () => {
        expect(u.quiz.length).toBeGreaterThanOrEqual(10);
        expect(u.quiz.length).toBeLessThanOrEqual(15);
        expect(u.quiz.filter((q) => q.kind === "dictation").length).toBeGreaterThanOrEqual(2);
        expect(u.quiz.filter((q) => q.kind === "choice" && q.audio).length).toBeGreaterThanOrEqual(4);
        for (const q of u.quiz) if (q.kind === "choice") distinctOptions(q.options);
      });
      it("has a task with 3–4 checklist items and a can-do line", () => {
        expect(u.task.checklist.length).toBeGreaterThanOrEqual(3);
        expect(u.task.checklist.length).toBeLessThanOrEqual(4);
        expect(u.canDo.trim()).not.toBe("");
      });
    });
  }
});

describe("gate forms", () => {
  it("have unique ids and belong to a known stage", () => {
    const ids = GATE_FORMS.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const f of GATE_FORMS) {
      expect(f.id).toMatch(/^s\df\d$/);
      expect(STAGES.some((s) => s.n === f.stage)).toBe(true);
    }
  });

  for (const f of GATE_FORMS) {
    describe(f.id, () => {
      const all: GateQuestion[] = [...f.listening.questions, ...f.reading.questions, ...f.use];
      it("has enough items per section", () => {
        expect(f.listening.questions.length).toBeGreaterThanOrEqual(5);
        expect(f.listening.dictation.length).toBeGreaterThanOrEqual(2);
        expect(f.reading.questions.length).toBeGreaterThanOrEqual(4);
        expect(f.use.length).toBeGreaterThanOrEqual(8);
      });
      it("references units of the same stage and has 4 distinct options", () => {
        for (const q of all) {
          expect(findUnit(q.unit)?.stage).toBe(f.stage);
          distinctOptions(q.options);
        }
        for (const d of f.listening.dictation) expect(findUnit(d.unit)?.stage).toBe(f.stage);
      });
    });
  }
});
