import { beforeEach, describe, expect, it, vi } from "vitest";

const mem = new Map<string, unknown>();
vi.mock("server-only", () => ({}));
vi.mock("./db", () => ({
  getStore: async () => ({
    get: async (k: string) => (mem.has(k) ? structuredClone(mem.get(k)) : null),
    set: async (k: string, v: unknown) => void mem.set(k, structuredClone(v)),
    list: async () => [],
  }),
}));

const { bumpAiUsage, getAiUsage, getRoadmap, saveRoadmap } = await import("./store");
const { today } = await import("./date");

const profile = (speaking: number, listening: number) => ({
  createdAt: "", planStart: "2026-12-01", cycle: 1, lastTestId: "", usedPassages: [], minutesPerDay: 45,
  skills: { use: 2, reading: 2, writing: 2, speaking, listening },
});

beforeEach(() => mem.clear());

describe("roadmap store", () => {
  it("has no roadmap before the placement test", async () => expect(await getRoadmap()).toBeNull());

  it("creates a roadmap from the placement skills", async () => {
    mem.set("profile", profile(2, 2.2));
    expect(await getRoadmap()).toMatchObject({ stage: 2, startStage: 2, units: {}, gates: [] });
  });

  it("keeps only the last 50 gate attempts", async () => {
    mem.set("profile", profile(1, 1));
    const rm = (await getRoadmap())!;
    rm.gates = Array.from({ length: 60 }, (_, i) => ({ id: `g${i}` }) as never);
    await saveRoadmap(rm);
    const saved = (await getRoadmap())!;
    expect(saved.gates).toHaveLength(50);
    expect(saved.gates[0].id).toBe("g10");
  });

  it("counts AI calls per month", async () => {
    await bumpAiUsage();
    await bumpAiUsage(2);
    expect(await getAiUsage(today().slice(0, 7))).toBe(3);
  });
});
