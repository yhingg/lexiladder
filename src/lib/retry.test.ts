import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Feedback, GateAttempt, WorkEntry } from "@/lib/types";

const mem = new Map<string, unknown>();
vi.mock("server-only", () => ({}));
vi.mock("@/lib/db", () => ({
  getStore: async () => ({
    get: async (k: string) => (mem.has(k) ? structuredClone(mem.get(k)) : null),
    set: async (k: string, v: unknown) => void mem.set(k, structuredClone(v)),
    list: async (prefix: string) =>
      [...mem.entries()].filter(([k]) => k.startsWith(prefix)).map(([key, value]) => ({ key, value: structuredClone(value) })),
  }),
}));
vi.mock("@/content/roadmap", async (importOriginal) =>
  (await import("@/lib/roadmap.fixtures")).mockRoadmapContent(importOriginal as never),
);

const { isRetrySrc, resolveRetrySource } = await import("./retry");
const { listRetries } = await import("./store");

const fb = { score: 2.1, cefr: "A2", improvements: ["Add a reason"] } as Feedback;
const work = (id: string, extra: Partial<WorkEntry> = {}): WorkEntry => ({
  id, kind: "speaking", date: "2026-12-02", at: `2026-12-02T0${id.length}:00:00Z`,
  promptId: "p1", promptText: "Q", text: "A", level: "A2", feedback: fb, ...extra,
});
const attempt = (id: string, formId: string): GateAttempt => ({
  id, stage: 1, formId, date: "2026-12-02", at: "", status: "pending-ai",
  sections: { listening: 1, reading: 1, use: 1, writing: null, speaking: null },
  overall: null, missed: [], writing: { text: "w" }, speaking: { text: "Hello I am Niran" },
});

beforeEach(() => mem.clear());

describe("isRetrySrc", () => {
  it("accepts the three source kinds and nothing else", () => {
    expect(["work:a1", "test:t-1", "gate:g1"].every(isRetrySrc)).toBe(true);
    expect(["bad", "work:", "file:x", "work:a/b", 3].some(isRetrySrc)).toBe(false);
  });
});

describe("resolveRetrySource", () => {
  it("resolves a speaking work entry", async () => {
    mem.set("work:w1", work("w1"));
    expect(await resolveRetrySource("work:w1")).toMatchObject({
      src: "work:w1", kind: "work", promptText: "Q", firstText: "A", firstFeedback: fb, level: "A2", backHref: "/work/w1",
    });
  });

  it("rejects writing work, retries and unknown ids", async () => {
    mem.set("work:w2", work("w2", { kind: "writing" }));
    mem.set("work:w3", work("w3", { retryOf: "work:w1" }));
    for (const s of ["work:w2", "work:w3", "work:nope", "test:nope", "gate:nope", "bad"]) {
      expect(await resolveRetrySource(s)).toBeNull();
    }
  });

  it("resolves placement speaking and maps Pre-A1 to A1", async () => {
    mem.set("test:t1", {
      id: "t1", skills: { speaking: { score: 0.3, level: "Pre-A1", source: "self" } },
      speaking: { prompt: "Talk about your job", transcript: "I engineer", feedback: fb, checklist: 2 },
    });
    mem.set("test:t2", { id: "t2", skills: { speaking: { score: 2, level: "A2", source: "self" } } });
    expect(await resolveRetrySource("test:t1")).toMatchObject({
      kind: "test", promptText: "Talk about your job", firstText: "I engineer", level: "A1", backHref: "/test/result/t1",
    });
    expect(await resolveRetrySource("test:t2")).toBeNull(); // no speaking part
  });

  it("resolves a gate attempt without feedback and drops one whose form is gone", async () => {
    mem.set("profile", { skills: { use: 1, reading: 1, writing: 1, speaking: 1, listening: 1 } });
    mem.set("roadmap", { stage: 1, startStage: 1, units: {}, reports: [], gates: [attempt("g1", "s1f1"), attempt("g2", "zzz")] });
    const g1 = await resolveRetrySource("gate:g1");
    expect(g1).toMatchObject({
      kind: "gate", promptText: "Introduce yourself.", firstText: "Hello I am Niran", level: "A2", backHref: "/roadmap/gate/g1",
    });
    expect(g1?.firstFeedback).toBeUndefined();
    expect(await resolveRetrySource("gate:g2")).toBeNull();
  });
});

describe("listRetries", () => {
  it("lists retries of one source, oldest first", async () => {
    mem.set("work:w1", work("w1"));
    mem.set("work:r2", work("r2", { retryOf: "work:w1", at: "2026-12-03T10:00:00Z" }));
    mem.set("work:r1", work("r1", { retryOf: "work:w1", at: "2026-12-03T09:00:00Z" }));
    mem.set("work:r9", work("r9", { retryOf: "test:t1", at: "2026-12-03T08:00:00Z" }));
    expect((await listRetries("work:w1")).map((w) => w.id)).toEqual(["r1", "r2"]);
  });
});
