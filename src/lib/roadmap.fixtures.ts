// Test-only fixture content, independent of the authored stage files.
import type { Dialogue, GateForm, GateQuestion, QuizItem, Unit } from "@/content/roadmap/types";

const dialogue: Dialogue = {
  title: "Hello",
  th: "ทักทาย",
  lines: [
    { who: "A", en: "Hello, I'm Anna.", th: "สวัสดี ฉันชื่อแอนนา" },
    { who: "B", en: "Hi Anna. I'm Somchai.", th: "สวัสดีแอนนา ผมชื่อสมชาย" },
    { who: "A", en: "Nice to meet you.", th: "ยินดีที่ได้รู้จัก" },
    { who: "B", en: "Nice to meet you too.", th: "ยินดีที่ได้รู้จักเช่นกัน" },
  ],
};

const quiz: QuizItem[] = [
  { kind: "choice", audio: "I'm a site engineer.", q: "What is his job?", options: ["site engineer", "driver", "cook", "teacher"] },
  { kind: "choice", q: "___ name is Anna.", options: ["My", "I", "Me", "Mine"] },
  { kind: "dictation", audio: "Could you say that again?" },
];

export function fixtureUnit(stage: number, n: number): Unit {
  const id = `s${stage}u${String(n).padStart(2, "0")}`;
  return {
    id,
    stage,
    n,
    title: `Unit ${n}`,
    th: `หน่วย ${n}`,
    canDo: `ฉันทำหน่วย ${n} ได้`,
    frames: [
      {
        en: "I'm ___.",
        th: "ฉันเป็น ___",
        examples: [
          ["I'm Somchai.", "ฉันชื่อสมชาย"],
          ["I'm a project manager.", "ฉันเป็นผู้จัดการโครงการ"],
          ["I'm from Bangkok.", "ฉันมาจากกรุงเทพฯ"],
        ],
      },
      {
        en: "Could you ___?",
        th: "คุณช่วย ___ ได้ไหม",
        examples: [
          ["Could you say that again?", "ช่วยพูดอีกครั้งได้ไหม"],
          ["Could you speak slowly?", "ช่วยพูดช้า ๆ ได้ไหม"],
          ["Could you spell that?", "ช่วยสะกดได้ไหม"],
        ],
      },
    ],
    words: [{ word: "site", pos: "n", th: "ไซต์งาน", example: "I work on the site." }],
    grammar: { title: "be", th: "am/is/are", examples: ["I am Anna."] },
    dialogues: [dialogue],
    quiz,
    task: { kind: "speaking", text: "Introduce yourself.", th: "แนะนำตัว", checklist: ["name", "job", "company"] },
  };
}

export const FIX_UNITS: Unit[] = [fixtureUnit(1, 1), fixtureUnit(1, 2), fixtureUnit(1, 3), fixtureUnit(2, 1)];

const gq = (q: string, unit: string): GateQuestion => ({ q, options: ["right", "wrong a", "wrong b", "wrong c"], unit });

export function fixtureForm(n: number): GateForm {
  const id = `s1f${n}`;
  return {
    id,
    stage: 1,
    listening: {
      dialogue,
      questions: [gq("L1", "s1u01"), gq("L2", "s1u02")],
      dictation: [{ audio: "Nice to meet you.", unit: "s1u03" }],
    },
    reading: { text: "Dear Anna, ...", questions: [gq("R1", "s1u02"), gq("R2", "s1u02")] },
    use: [gq("U1", "s1u01"), gq("U2", "s1u03")],
    writing: { kind: "writing", text: "Write an email.", th: "เขียนอีเมล", checklist: ["a", "b", "c"] },
    speaking: { kind: "speaking", text: "Introduce yourself.", th: "แนะนำตัว", checklist: ["a", "b", "c"] },
  };
}

export const FIX_FORMS: GateForm[] = [fixtureForm(1), fixtureForm(2), fixtureForm(3)];

/** Factory for `vi.mock("@/content/roadmap", ...)`: swaps authored content for the fixtures. */
export async function mockRoadmapContent(importOriginal: () => Promise<typeof import("@/content/roadmap")>) {
  const real = await importOriginal();
  return {
    ...real,
    UNITS: FIX_UNITS,
    GATE_FORMS: FIX_FORMS,
    unitsFor: (stage: number) => FIX_UNITS.filter((u) => u.stage === stage).sort((a, b) => a.n - b.n),
    findUnit: (id: string) => FIX_UNITS.find((u) => u.id === id),
    gateFormsFor: (stage: number) => FIX_FORMS.filter((f) => f.stage === stage),
    findGateForm: (id: string) => FIX_FORMS.find((f) => f.id === id),
  };
}
