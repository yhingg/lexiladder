import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Feedback } from "@/lib/types";

vi.mock("server-only", () => ({}));
const parse = vi.fn();
vi.mock("@anthropic-ai/sdk", () => ({
  default: class {
    beta = { messages: { parse: (...a: unknown[]) => parse(...a) } };
  },
}));

const { assess } = await import("./ai");

const prev = {
  improvements: ["Add a reason with because"],
  corrections: [{ original: "I am engineer", corrected: "I am an engineer", why_th: "a/an" }],
  improved_version: "I am an engineer at a data center.",
} as Feedback;
const userMessage = () => (parse.mock.calls[0][0] as { messages: { content: string }[] }).messages[0].content;

beforeEach(() => {
  parse.mockReset();
  parse.mockResolvedValue({ stop_reason: "end_turn", parsed_output: { score: 2 } });
});

describe("assess on a retry", () => {
  it("gives the AI the corrections, not only the improvements", async () => {
    await assess({ kind: "speaking", prompt: "P", text: "T", previous: { text: "I am engineer", feedback: prev } });
    const m = userMessage();
    expect(m).toContain("Add a reason with because");
    expect(m).toContain("I am engineer → I am an engineer");
  });

  it("says reusing the improved version is expected, not memorisation", async () => {
    await assess({ kind: "speaking", prompt: "P", text: "T", previous: { text: "I am engineer", feedback: prev } });
    const m = userMessage();
    expect(m).toContain("I am an engineer at a data center.");
    expect(m).toMatch(/do not lower the score for reusing/i);
  });

  it("adds no retry block to a first attempt", async () => {
    await assess({ kind: "speaking", prompt: "P", text: "T" });
    expect(userMessage()).not.toContain("retry");
  });
});
