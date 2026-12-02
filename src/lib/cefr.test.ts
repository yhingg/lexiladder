import { describe, expect, it } from "vitest";
import { levelProgress } from "./cefr";

describe("levelProgress", () => {
  it("places a score inside its level", () => {
    const r = levelProgress(1.9);
    expect(r.level).toBe("A2");
    expect(r.next).toBe("B1");
    expect(r.pct).toBeCloseTo(0.4);
  });
  it("handles Pre-A1", () => {
    const r = levelProgress(0.3);
    expect(r.level).toBe("Pre-A1");
    expect(r.next).toBe("A1");
    expect(r.pct).toBeCloseTo(0.6);
  });
  it("has no next level at the top", () => {
    const r = levelProgress(6.2);
    expect(r.level).toBe("C2");
    expect(r.next).toBeNull();
  });
  it("starts a level at x.5", () => expect(levelProgress(2.5)).toMatchObject({ level: "B1", pct: 0 }));
});
