# Career Roadmap — Phase 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the roadmap engine end to end, with all of Stage 1 content, so the daily plan is driven by the learner's current unit. The engine covers:
- 6 stages, and units inside each stage
- 5 steps per unit
- unit quiz, gate test and remedial plan

**Architecture:**
- **Content** is static TypeScript under `src/content/roadmap/` (hand-authored, validated by tests).
- **Rules** (unlocks, scoring, gate pass, remedial) live in a pure, client-safe module `src/lib/roadmap.ts`, unit-tested with Vitest.
- **Progress** is one kv record `roadmap` read and written through `src/lib/store.ts`, with server actions in `src/app/actions.ts`.
- **UI** lives under `src/app/(main)/roadmap/` and the rewritten `/plan` page.

**Tech Stack:**
- Next.js 16.4.6 (App Router; `params`/`searchParams` are Promises; React Compiler on), React 19, Tailwind v4
- Supabase kv store (local mode: `.data/db.json`)
- Web Speech API (`speak()` in `src/components/SpeakButton.tsx`, `SpeechRecorder`)
- Anthropic SDK via `assess()` in `src/lib/ai.ts`
- Vitest (new, dev only)

**Spec:** `docs/superpowers/specs/2026-12-02-career-roadmap-design.md` (Thai). Read it before starting any task.

## Global Constraints

**Copy and privacy**
- The repo is public: never put the learner's email or personal data in any file.
- All learner-facing copy is Thai, with English examples in English.
- Result pages encourage and say what to do next. They never say the learner "failed" (no "สอบตก").

**Thresholds** (constants exported from `src/lib/roadmap.ts`)
- Unit step pass: `STEP_PASS = 0.8` (frames, quiz).
- Shadowing match: `SHADOW_MATCH = 0.7`. Shadowing never blocks.
- Gate pass: `GATE_PASS = 0.75` overall **and** `GATE_FLOOR = 0.6` minimum per section.
- Remedial length: `REMEDIAL_DAYS = 14`.
- Reassessment every `REASSESS_DAYS = 84` days. It never decides stage progression.

**AI**
- Writing and speaking gate sections are graded only by AI.
- With no AI (no key or an error), the attempt is stored as `"pending-ai"`. It does not pass, does not create a remedial plan, and can be re-graded later.
- Self-assessment never decides a gate.
- AI-generated content is never used in gate tests. Phase 1 generates no content.

**Start stage and progression**
- The start stage comes from `min(skills.speaking, skills.listening)`:
  - score < 1.5 → stage 1
  - score < 2.5 → stage 2
  - otherwise → stage 3
- There is no demotion. Units of earlier stages stay open for review.

**Vocabulary**
- Unit vocabulary **replaces** the old 8-new-words-a-day CEFR stream while a roadmap stage has content.
- SRS review of all old cards continues.

**Speech input**
- Every speech step must also accept typed input: Firefox and iOS Safari have no SpeechRecognition.

**Identifiers**
- Unit ids: `s<stage>u<2-digit n>`, e.g. `s1u01`.
- Gate form ids: `s<stage>f<n>`, e.g. `s1f1`.
- Item keys:

  | Kind | Key format |
  |---|---|
  | Unit quiz | `uq:<unitId>#<i>` |
  | Gate question | `gt:<formId>:<listening\|reading\|use>#<i>` |
  | Gate dictation | `gt:<formId>:dict#<i>` |
  | Unit word (SRS id) | `u:<unitId>#<i>` |

**Repo conventions**
- Run `npx tsc --noEmit`, `npx eslint src` and `npm test` before every commit.
- End every commit message with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **The browser has no SpeechRecognition** (Firefox, iOS Safari, mic denied).
   - Expected: shadowing and frame drill still finish with typed input.
   - Pinned in Task 6 (manual check with recognition stubbed out) and Task 2 (grading accepts typed text).
2. **AI fails during a gate** (no key, credit exhausted, refusal, timeout).
   - Expected: the attempt is `pending-ai`, the stage is unchanged, no remedial is created, and "ตรวจอีกครั้ง" later completes it.
   - Pinned in Task 3 tests and Task 4.
3. **Double submit or a refresh on the gate submit.**
   - Expected: exactly one attempt is recorded.
   - Pinned by the idempotent `attemptId` in Task 3 (`applyGate`) and Task 4.
4. **The learner is placed in a stage with no authored content yet** (stage 2–6 in phase 1).
   - Expected: no crash. The roadmap page says the content is being prepared, and the daily plan falls back to the legacy plan.
   - Pinned in Task 2 (`currentUnit` returns null) and Task 5 (fallback test).
5. **Stored progress refers to unit ids or forms that no longer exist** (content edited later), or there is no profile yet.
   - Expected: unknown ids are ignored. With no profile, the roadmap pages send the learner to the placement test.
   - Pinned in Task 2 (unknown ids) and Task 4 (`getRoadmap` returns null without a profile).

---

### Task 1: Test harness, content types and stage outline

**Files:**
- Modify: `package.json` (add `vitest` devDependency, script `"test": "vitest run"`)
- Create: `vitest.config.ts`
- Create: `src/content/roadmap/types.ts`
- Create: `src/content/roadmap/stages.ts`
- Create: `src/content/roadmap/index.ts`
- Test: `src/content/roadmap/content.test.ts`

**Interfaces:**
- Produces, in `types.ts`:
  ```ts
  export type Pair = [en: string, th: string];
  export interface Frame { en: string; th: string; examples: Pair[] }            // en/th contain "___" slots
  export interface UnitWord { word: string; pos: string; th: string; example: string }
  export interface DialogueLine { who: "A" | "B"; en: string; th: string }
  export interface Dialogue { title: string; th: string; lines: DialogueLine[] }
  export type QuizItem =
    | { kind: "choice"; audio?: string; q: string; options: [string, string, string, string] } // options[0] correct
    | { kind: "dictation"; audio: string };
  export interface UnitTask { kind: "speaking" | "writing"; text: string; th: string; checklist: string[] }
  export interface Unit {
    id: string; stage: number; n: number; title: string; th: string; canDo: string;
    frames: Frame[]; words: UnitWord[];
    grammar: { title: string; th: string; examples: string[] };
    dialogues: Dialogue[]; quiz: QuizItem[]; task: UnitTask;
  }
  export interface GateQuestion { q: string; options: [string, string, string, string]; unit: string }
  export interface GateForm {
    id: string; stage: number;
    listening: { dialogue: Dialogue; questions: GateQuestion[]; dictation: { audio: string; unit: string }[] };
    reading: { text: string; questions: GateQuestion[] };
    use: GateQuestion[]; writing: UnitTask; speaking: UnitTask;
  }
  export interface StageInfo {
    n: number; levels: string; theme: string; th: string; canDo: string[];
    months: string; targetScore: number; rate: number;
  }
  ```
- Produces, in `index.ts`:
  - `STAGES: StageInfo[]`
  - `UNITS: Unit[]`
  - `GATE_FORMS: GateForm[]`
  - `unitsFor(stage: number): Unit[]` (sorted by `n`)
  - `findUnit(id: string): Unit | undefined`
  - `gateFormsFor(stage: number): GateForm[]`
  - `findGateForm(id: string): GateForm | undefined`
  - `findUnitWord(srsId: string): (UnitWord & { id: string; unit: Unit }) | undefined`
  - `unitPromptId(unitId: string): string`, which returns `` `u:${unitId}:task` ``
  - `findUnitPrompt(id: string): Prompt | undefined`, which maps a unit task to the existing `Prompt` type with `level` = `"A2"` for stage 1
  - `UNITS` and `GATE_FORMS` start as empty arrays that later tasks fill by importing stage files.

- [ ] **Step 1: Install Vitest and add config.**
  - `npm i -D vitest`.
  - `vitest.config.ts` aliases `@` to `path.resolve(__dirname, "src")`, sets `test.include: ["src/**/*.test.ts"]` and `environment: "node"`.
- [ ] **Step 2: Write `stages.ts` with the 6 stages, copied from spec §5.**
  - `levels`, `theme`, `th`, `canDo` (one Thai line per "ผ่านเมื่อทำได้" clause) and `months`.
  - `targetScore`: 2, 3, 3.5, 4, 4.5, 5.
  - `rate` (TTS speed): 0.8, 0.85, 0.9, 0.95, 1.0, 1.0.
- [ ] **Step 3: Write the failing content validation test `content.test.ts`.**
  - It iterates over `UNITS` and `GATE_FORMS`, so it passes vacuously now and guards every later content task. Assertions per unit:
    - id matches `/^s\du\d{2}$/`
    - ids are unique
    - `frames.length` is 8–12, each with 3–5 examples
    - every frame `en` contains `___`
    - `words.length` is 15–25
    - `dialogues.length` is 1–2, each with 4–12 lines
    - `quiz.length` is 10–15, with ≥ 2 dictation and ≥ 4 choice items carrying `audio`
    - each choice has 4 distinct non-empty options
    - `task.checklist.length` is 3–4
    - `canDo` is non-empty
  - Per gate form:
    - `listening.questions.length >= 5`
    - `listening.dictation.length >= 2`
    - `reading.questions.length >= 4`
    - `use.length >= 8`
    - every question's `unit` resolves via `findUnit` to a unit of the same stage
    - 4 distinct options
  - Also assert `STAGES.length === 6` and `STAGES.map(s => s.n)` equals `[1,2,3,4,5,6]`.
- [ ] **Step 4: Implement `types.ts` and `index.ts`.** Run `npm test`. Expected: PASS.
- [ ] **Step 5: Commit** "Add roadmap content types, stage outline and test harness".

---

### Task 2: Core roadmap rules (units and steps)

**Files:**
- Create: `src/lib/roadmap.ts`
- Modify: `src/lib/types.ts` (add progress types)
- Test: `src/lib/roadmap.test.ts`

**Interfaces:**
- Consumes:
  - `Unit`, `unitsFor`, `findUnit`, `STAGES` (Task 1)
  - `compareDictation(target, given)` and `normalizeWords` from `src/lib/ladder.ts`
  - `shuffle` from `src/lib/quiz.ts`
  - `Skill` from `src/lib/cefr.ts`
- Produces, in `types.ts`:
  ```ts
  export type UnitStep = "listen" | "shadow" | "frames" | "use" | "quiz";
  export interface UnitProgress { done: UnitStep[]; best: Partial<Record<"frames" | "quiz", number>>; passedAt?: string }
  export type GateSection = "listening" | "reading" | "use" | "writing" | "speaking";
  export interface GateAttempt {
    id: string; stage: number; formId: string; date: string; at: string;
    status: "passed" | "failed" | "pending-ai";
    sections: Record<GateSection, number | null>; overall: number | null; missed: string[];
    writing: { text: string; feedback?: Feedback }; speaking: { text: string; feedback?: Feedback };
  }
  export interface RemedialPlan { stage: number; from: string; until: string; skills: GateSection[]; units: string[]; tasks: string[]; done: string[] } // task = `${unitId}:${UnitStep}`
  export interface RoadmapProgress {
    stage: number; startStage: number; units: Record<string, UnitProgress>;
    gates: GateAttempt[]; remedial?: RemedialPlan; reports: { key: string; at: string; note?: string }[];
  }
  ```
- Produces, in `roadmap.ts`:
  - Constants: `STEP_PASS`, `SHADOW_MATCH`, `UNIT_STEPS: UnitStep[]` = `["listen","shadow","frames","use","quiz"]`
  - `startRoadmapStage(skills?: Record<Skill, number>): 1 | 2 | 3`
  - `newRoadmap(skills?: Record<Skill, number>): RoadmapProgress`
  - `unitUnlocked(rm: RoadmapProgress, unitId: string): boolean`
  - `stepUnlocked(rm: RoadmapProgress, unitId: string, step: UnitStep): boolean`
  - `nextStep(rm: RoadmapProgress, unitId: string): UnitStep | null`
  - `recordStep(rm: RoadmapProgress, unitId: string, step: UnitStep, date: string, score?: number): RoadmapProgress` (pure, returns a new object)
  - `currentUnit(rm: RoadmapProgress): Unit | null`
  - `passedUnits(rm: RoadmapProgress): Unit[]`
  - `shadowMatch(target: string, heard: string): boolean`
  - `buildFrameDrill(unit: Unit, seed: string, n?: number): { key: string; th: string; pattern: string; target: string }[]` (default `n = 12`; key `` `${frameIndex}.${exampleIndex}` ``)
  - `gradeFrameDrill(unit: Unit, seed: string, answers: Record<string, string>): { pct: number; items: { key: string; ok: boolean; score: number }[] }`
  - `gradeUnitQuiz(unit: Unit, answers: Record<string, string>): { pct: number; wrong: string[] }` (keys `uq:<unitId>#<i>`)

The unit tests use a small fixture unit, built in the test file, that satisfies the Task 1 shape. They do not depend on authored content.

- [ ] **Step 1: Write the failing tests in `roadmap.test.ts`.**
  - **Start stage:**
    - `startRoadmapStage(undefined) === 1`
    - speaking 0.9 with listening 3 → 1 (the min wins)
    - speaking 2.0 with listening 2.2 → 2
    - speaking 3.4 with listening 4 → 3
    - speaking 5 with listening 5 → 3 (capped)
  - **Unlocks:**
    - The first unit of `rm.stage` is unlocked.
    - The second unit is locked until the first has `passedAt`.
    - Units of stages below `rm.stage` are all unlocked.
    - `unitUnlocked(rm, "nope") === false`.
  - **Step order:**
    - `stepUnlocked(..., "shadow")` is false until `"listen"` is done.
    - `"use"` is false until frames has been recorded with score ≥ 0.8.
  - **recordStep:**
    - frames with score 0.79 is not added to `done` but sets `best.frames = 0.79`.
    - frames with 0.8 is added to `done`.
    - quiz with 0.85 adds `"quiz"` and sets `passedAt = date`.
    - Recording `"listen"` twice keeps a single entry.
    - Recording a step listed in `rm.remedial.tasks` adds it to `rm.remedial.done`.
  - **currentUnit:**
    - Returns the first not-passed unit of `rm.stage`.
    - Returns `null` when the stage has no units, e.g. `{ ...rm, stage: 6 }` in phase 1.
  - **Answer matching:**
    - `shadowMatch("Could you say that again?", "could you say that again")` is true.
    - `shadowMatch(..., "say again")` is false.
    - `gradeFrameDrill` with exact targets → pct 1.
    - `gradeFrameDrill` with typed contractions, e.g. "I'm" vs "I am" → counted ok.
    - `gradeUnitQuiz` choice correct when the answer equals `options[0]`.
    - `gradeUnitQuiz` dictation correct when `compareDictation(...).score >= 0.8`.
    - Wrong keys are listed in `wrong`.
- [ ] **Step 2: Run** `npx vitest run src/lib/roadmap.test.ts`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement `roadmap.ts` and the types.**
  - Keep the file free of `server-only` imports so client components can use it.
  - `buildFrameDrill` flattens all frame examples, shuffles them with `shuffle(list, seed)` and takes `n`.
  - `pattern` is the frame `en` with its `___` slots.
- [ ] **Step 4: Run tests.** Expected: PASS.
- [ ] **Step 5: Commit** "Add roadmap unit and step rules".

---

### Task 3: Gate test and remedial rules

**Files:**
- Modify: `src/lib/roadmap.ts`
- Test: `src/lib/roadmap-gate.test.ts`

**Interfaces:**
- Consumes: Task 1 and Task 2 types, `addDays` from `src/lib/date.ts`.
- Produces:
  - Constants: `GATE_PASS`, `GATE_FLOOR`, `REMEDIAL_DAYS`
  - `canTakeGate(rm: RoadmapProgress, date: string): { ok: true } | { ok: false; reason: "units" | "remedial" | "pending" | "no-content" }`
  - `pickGateForm(rm: RoadmapProgress): GateForm | null`: the form of `rm.stage` with the fewest attempts; ties go to array order
  - `gradeGateObjective(form: GateForm, answers: Record<string, string>): { listening: number; reading: number; use: number; missed: string[] }`
    - Listening = (correct questions + Σ dictation `compareDictation` scores) / (questions + dictations).
    - A dictation item counts as missed when its score is below 0.8.
  - `aiSectionPct(score: number, stage: number): number` = `clamp(score / STAGES[stage-1].targetScore, 0, 1)`
  - `gateResult(sections: Record<GateSection, number | null>): { overall: number | null; passed: boolean }`
    - Returns `overall: null, passed: false` when any section is null.
    - Otherwise overall is the mean of the 5 sections, and it passes when overall ≥ 0.75 and every section ≥ 0.6.
  - `buildRemedial(form: GateForm, attempt: GateAttempt, date: string): RemedialPlan`
  - `applyGate(rm: RoadmapProgress, attempt: GateAttempt): RoadmapProgress`
  - `remedialReady(rm: RoadmapProgress, date: string): boolean`

- [ ] **Step 1: Write the failing tests** (fixture stage-1 units and form built in the test file).
  - **canTakeGate:**
    - `"units"` while any unit of the stage is not passed.
    - `"no-content"` when the stage has no units.
    - `"pending"` when the last attempt for the stage is `pending-ai`.
    - `"remedial"` when `rm.remedial` exists and `remedialReady` is false.
    - Otherwise `ok`.
  - **pickGateForm:** with forms f1, f2, f3 and one attempt on f1 → f2.
  - **gradeGateObjective:**
    - All-correct answers → 1/1/1, `missed` empty.
    - A wrong reading answer → reading < 1, and its `gt:` key is in `missed`.
  - **aiSectionPct:** `aiSectionPct(1.5, 1) === 0.75` and `aiSectionPct(3, 1) === 1`.
  - **gateResult:**
    - Sections all 0.8 → passed.
    - Overall 0.8 but writing 0.55 → not passed.
    - Speaking null → `{ overall: null, passed: false }`.
  - **applyGate:**
    - A passed attempt: `stage` + 1 and `remedial` cleared.
    - A failed attempt sets `remedial`:
      - `until = date + 14 days`
      - `skills` = sections below 0.75
      - `units` = units referenced by `missed`, most-missed first
      - `tasks` maps each unit to steps by skill: listening → listen and shadow; use → frames and quiz; reading → quiz; writing/speaking → use. Capped at 20.
      - When `missed` is empty but writing or speaking is weak, it uses every stage unit's `use` step.
    - A `pending-ai` attempt is appended but leaves `stage` and `remedial` unchanged.
    - Applying an attempt with an id already in `rm.gates` replaces it instead of adding a duplicate.
    - Stage never exceeds 7, where 7 means all done.
  - **remedialReady:** false before `until`, false while tasks are not all done, true when both are satisfied.
- [ ] **Step 2: Run** `npx vitest run src/lib/roadmap-gate.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement the functions in `roadmap.ts`.**
- [ ] **Step 4: Run** `npm test`. Expected: PASS.
- [ ] **Step 5: Commit** "Add gate test scoring and remedial plan rules".

---

### Task 4: Persistence and server actions

**Files:**
- Modify: `src/lib/store.ts`
- Modify: `src/app/actions.ts`
- Modify: `src/lib/items.ts` (resolve `uq:` and `gt:` keys so `/review` can show roadmap mistakes)
- Modify: `src/lib/plan.ts:5`, only if needed for imports (no behaviour change here)

**Interfaces:**
- Consumes: everything in Tasks 1–3, `assess()` from `src/lib/ai.ts`, `addMistakes`/`removeMistakes`, `markDone`, `addCustomWords`-style SRS writes.
- Produces, in `store.ts`:
  - `getRoadmap(): Promise<RoadmapProgress | null>`
    - Returns null when there is no profile.
    - Otherwise returns the saved `"roadmap"` record, or `newRoadmap(profile.skills)`.
  - `saveRoadmap(rm: RoadmapProgress): Promise<void>` (cap `gates` to the last 50 and `reports` to the last 200)
  - `bumpAiUsage(): Promise<void>` (key `` `ai:usage:${date.slice(0,7)}` ``, a number)
  - `getAiUsage(month: string): Promise<number>`
- Produces, in `actions.ts`, all of which call `revalidatePath("/", "layout")`:
  - `completeUnitStep(opts: { unitId: string; step: "listen" | "shadow"; date: string }): Promise<{ error?: string }>`
  - `submitFrameDrill(opts: { unitId: string; seed: string; date: string; answers: Record<string, string> }): Promise<{ pct: number; items: { key: string; ok: boolean; score: number }[]; error?: string }>`
  - `submitUnitQuiz(opts: { unitId: string; date: string; answers: Record<string, string> }): Promise<{ pct: number; wrong: string[]; passed: boolean; error?: string }>`
    - Adds wrong answers to mistakes with source `` `unit:${unitId}` ``.
    - Removes correctly answered keys from mistakes.
    - Marks the day task `unit` done with score pct × 100.
  - `submitGate(opts: { attemptId: string; formId: string; date: string; answers: Record<string, string>; writing: string; speaking: string }): Promise<{ id?: string; error?: string }>`
    - Returns the existing attempt when `attemptId` is already stored.
    - Checks `canTakeGate`.
    - Grades the objective sections.
    - Calls `assess()` for writing and speaking (with `targetLevel` = the stage's end level) and calls `bumpAiUsage` per call.
    - On any AI error, saves the attempt as `pending-ai` with null sections.
    - Applies `applyGate`, adds missed items to mistakes, and marks the task `gate` done.
  - `regradeGate(attemptId: string): Promise<{ error?: string }>`: re-runs AI on a `pending-ai` attempt, then `applyGate`.
  - `reportItem(key: string, note?: string): Promise<void>`
  - `submitWork` (existing):
    - Resolves the prompt with `findPrompt(id) ?? findUnitPrompt(id)`.
    - When the id starts with `u:`, it also calls `recordStep(rm, unitId, "use", date)`.
    - It calls `bumpAiUsage()` whenever it calls `assess`.
  - All actions reject a `unitId` that is not `unitUnlocked`, and a step that is not `stepUnlocked`, with the Thai error `"ยังไม่ปลดล็อก"`.

- [ ] **Step 1: Implement the store functions and actions** as specified above.
- [ ] **Step 2: Extend `getItem` in `items.ts`.**
  - `uq:` keys resolve to the unit quiz item. For dictation items, the `q` is `"🎧 " + audio` and the correct answer is `audio`.
  - `gt:` keys resolve to the gate question, or the dictation text.
- [ ] **Step 3: Run** `npx tsc --noEmit` and `npx eslint src`, then `npm test`. Expected: all clean.
- [ ] **Step 4: Commit** "Persist roadmap progress and add roadmap server actions".

---

### Task 5: Daily plan from the roadmap, and unit vocabulary

**Files:**
- Modify: `src/lib/plan.ts`
- Modify: `src/app/(main)/page.tsx` (pass the roadmap; update the "โฟกัสของคุณ" card)
- Modify: `src/app/(main)/vocab/page.tsx` (unit words as new words)
- Test: `src/lib/plan.test.ts`

**Interfaces:**
- Consumes: `currentUnit`, `nextStep`, `passedUnits`, `canTakeGate`, `remedialReady` (Tasks 2–3), `findUnitWord` (Task 1).
- Produces:
  - `TaskKind` gains `"unit" | "gate" | "remedial"`; `KIND_META` gets entries 🧩 Unit, 🏁 Gate test, 🛠️ บทซ่อม.
  - `export const REASSESS_DAYS = 84`
  - `dayPlan(profile: Profile, date: string, rm?: RoadmapProgress | null): DayPlan | null`
    - Uses `roadmapDayPlan` when `rm` is given and `currentUnit(rm)` or a gate or remedial task exists.
    - Otherwise uses the existing logic, renamed `legacyDayPlan`.
  - `roadmapDayPlan(profile: Profile, rm: RoadmapProgress, date: string): DayPlan`
  - `unitNewWords(rm: RoadmapProgress, srs: Record<string, SrsCard>, limit?: number): { id: string; word: string; pos: string; th: string; example: string }[]`
    - Returns words of the current unit not yet in SRS, `limit` default 8.

Task order and minutes for `roadmapDayPlan`, in priority order:

| # | Task | Minutes | Notes |
|---|---|---|---|
| 1 | `listening` | 15 | Existing Listening Ladder task, unchanged |
| 2a | `remedial` | 20 | Next undone remedial task, if `rm.remedial` has undone tasks. Href to the unit page at that step |
| 2b | `gate` | 50 | Otherwise, if `canTakeGate(rm, date).ok`. Href `/roadmap/gate` |
| 2c | `unit` | 20 | Otherwise, the next step of `currentUnit`. Href `/roadmap/unit/<id>?step=<step>` |
| 3 | `unit:review` | 10 | Shadow or frames of a passed unit, rotated by date. Only when a passed unit exists |
| 4 | `vocab` | 10 | |
| 5 | `unit:use` | 15 | Repeat the `use` step of a passed unit, on even day numbers only |

- Day 7 of each week (from `cyclePosition`) replaces tasks 3 and 5 with the existing `review` task (10 min).
- When `diffDays(profile.planStart, date) >= REASSESS_DAYS`, a `reassess` task goes first.
- Trimming: while total minutes > `profile.minutesPerDay`, drop the last task. Tasks 1 and 2 are never dropped.

- [ ] **Step 1: Write the failing tests in `plan.test.ts`.**
  - **Fallback:**
    - With no `rm`, `dayPlan` equals the legacy output (snapshot of task ids for a fixed profile and date).
    - With `rm.stage = 6` (no content), it also falls back.
  - **Main task (2a/2b/2c):**
    - A fresh stage-1 roadmap gives task ids `["listening", "unit", "vocab"]` when `minutesPerDay` is 45.
    - With an active remedial plan, the second task is `remedial`.
    - When every unit is passed and there is no remedial, the second task is `gate`.
  - **Other rules:**
    - `minutesPerDay` 30 keeps only `listening` and the main task.
    - Day 85 after `planStart` puts `reassess` first.
    - `unitNewWords` excludes ids already in SRS and returns at most 8.
- [ ] **Step 2: Run** `npx vitest run src/lib/plan.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement the plan changes.**
  - Home page: load `getRoadmap()` alongside the profile and pass it.
  - "โฟกัสของคุณ" card: when there is a roadmap, show the stage theme and the current unit's `canDo`.
  - Vocab page: when `getRoadmap()` has a current unit, new words come from `unitNewWords` instead of `newWordsFor`. The due list resolves `u:` ids through `findUnitWord`.
- [ ] **Step 4: Run** `npm test`, `npx tsc --noEmit` and `npx eslint src`. Expected: PASS and clean.
- [ ] **Step 5: Commit** "Drive the daily plan from the roadmap".

---

### Task 6: Stage 1 content, units 1–3, and the unit page

**Files:**
- Create: `src/content/roadmap/stage1/u01.ts`, `u02.ts`, `u03.ts` (one `export const unit: Unit` each)
- Create: `src/content/roadmap/stage1/index.ts` (exports `STAGE1_UNITS`, `STAGE1_GATES` = [] for now)
- Modify: `src/content/roadmap/index.ts` (spread `STAGE1_UNITS` into `UNITS`)
- Create: `src/app/(main)/roadmap/unit/[id]/page.tsx`
- Create: `src/app/(main)/roadmap/unit/[id]/UnitSteps.tsx` (client; contains the 5 step components or imports them from siblings)

**Content rules (stage 1):**
- Language is A1–A2: sentences of 12 words or fewer, present simple, past simple only from unit 9 on.
- The workplace is a Data Center construction or operations project in Thailand.
- Thai must read naturally.
- Speaker names in dialogues are generic, e.g. Somchai, Anna, Raj, David. No real companies.
- Meet the counts enforced by `content.test.ts`. Aim for 10 frames, 20 words, 1–2 dialogues of 6–10 lines, and 12 quiz items (6 choice with `audio`, 4 choice without, 2 dictation).
- `canDo` is a single Thai sentence starting "ฉัน…ได้".
- After writing each unit, re-read every English line for level and correctness, and every quiz item for exactly one correct option.

| Unit | Title | Focus |
|---|---|---|
| s1u01 | Hello, I'm… | Greet; say name, job title, company. Grammar: be (am/is/are), my/your |
| s1u02 | Sorry, could you say that again? | Ask to repeat, slow down, spell; say "I don't understand". Grammar: Could you…? |
| s1u03 | Numbers, dates and times | Numbers to 1,000, phone numbers, dates, clock times, rack/room numbers. Grammar: at/on/in for time |

**Unit page behaviour:**
- The page reads `?step=` and shows a stepper of the 5 steps. Locked steps are greyed out, and the current step is open.
- A locked unit renders the same locked card pattern as `/listen/[stage]/page.tsx` (🔒 + a link to the current unit).
- Unknown id → `notFound()`. No profile → link to `/test`.

| Step | Behaviour |
|---|---|
| listen | Dialogue lines with 🔊 and 🐢 buttons (`speak(line, STAGES[stage-1].rate)`). English and Thai are hidden until tapped. "ฟังทั้งหมด" plays every line. When every line has been played at least once (tracked client-side), call `completeUnitStep({ step: "listen" })` |
| shadow | One dialogue line at a time: play, then 🎙️ record (reuse the `SpeechRecorder` recognition approach) or type. Show the word marks from `compareDictation`, and ✓ when `shadowMatch`. "ต่อไป" is always enabled. After the last line, call `completeUnitStep({ step: "shadow" })` |
| frames | `buildFrameDrill(unit, seed)` with the seed in the URL `r` (same pattern as `/listen/[stage]`). Show `th` and `pattern`; the learner says or types the full sentence. Submit all answers with `submitFrameDrill`. Show per-item results and the pass/repeat message. Repeat uses a new `r` |
| use | Render `WorkEditor` with `promptId={unitPromptId(unit.id)}`, `kind={unit.task.kind}`, `taskId="unit"`, `aiEnabled={AI_ENABLED}`, plus the unit's grammar note card above it |
| quiz | Choice items auto-play `audio` once (re-playable). Dictation items have play buttons and a text input. Submit with `submitUnitQuiz`. Show results; on a pass, show a link to the next unit. Every item has a small "รายงานข้อนี้" link that calls `reportItem` |

- [ ] **Step 1: Write `u01.ts`–`u03.ts` and the stage 1 index.** Run `npm test`. Expected: the content tests PASS for the 3 units.
- [ ] **Step 2: Build the unit page and step components** as specified above.
- [ ] **Step 3: Verify in the browser with the local dev server.**
  - Start `preview_start` "lexiladder-dev". In local mode the roadmap is created from the seeded profile.
  - Complete all 5 steps of s1u01 with typed answers, and confirm s1u02 unlocks.
  - Fail the frames step on purpose (< 80%) and confirm "use" stays locked.
  - In devtools, run `delete window.webkitSpeechRecognition; delete window.SpeechRecognition`, then confirm shadowing and frames still complete by typing.
- [ ] **Step 4: Run** `npx tsc --noEmit`, `npx eslint src` and `npm test`. Expected: clean.
- [ ] **Step 5: Commit** "Add Stage 1 units 1–3 and the unit page".

---

### Task 7: Roadmap overview page (`/plan`)

**Files:**
- Modify: `src/app/(main)/plan/page.tsx` (rewrite as the Roadmap page)
- Modify: `src/lib/cefr.ts` (add `levelProgress`)
- Test: `src/lib/cefr.test.ts`

**Interfaces:**
- Produces: `levelProgress(score: number): { level: LevelOrPre; next: Level | null; pct: number }`, where pct is the position inside the current level.
  - Levels change at x.5, so A2 spans [1.5, 2.5).
  - Example: `levelProgress(1.9)` gives `{ level: "A2", next: "B1", pct: 0.4 }`.
  - Example: `levelProgress(6.2)` gives `next: null`.

**Page content:**
1. 6 stage cards (current one highlighted, passed ones ✓). Each shows the stage's `levels`, `theme`, `months` and `canDo`.
2. Current stage: its units with ✓, current or 🔒, linking to unlocked units.
3. If the stage has no units, a card saying "เนื้อหาด่านนี้กำลังเตรียม" and that the daily plan uses general practice meanwhile.
4. "ตอนนี้ทำได้แล้ว": the `canDo` of every passed unit.
5. Estimated date to the next stage.
   - With at least one passed unit: (units remaining) × (average days per passed unit, measured from the first `passedAt` to the latest).
   - Otherwise: the `months` text.
6. Skills with `levelProgress`, e.g. "A2 · ไปทาง B1 แล้ว 40%".
7. Gate status: a button when `canTakeGate` is ok, otherwise the Thai reason. Show the remedial plan's progress when one exists.
8. AI calls this month (`getAiUsage`) with a one-line tip to set a spend limit in Claude Console.

The legacy 28-day grid is removed from this page.

- [ ] **Step 1: Write the failing `levelProgress` tests** (1.9, 0.3 → Pre-A1 with next A1, 6.2).
- [ ] **Step 2: Run** `npx vitest run src/lib/cefr.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement `levelProgress` and the page.**
- [ ] **Step 4: Run tests and lint.** Check `/plan` in the browser: fresh roadmap, after passing s1u01, and with `rm.stage` set to 2 in `.data/db.json`.
- [ ] **Step 5: Commit** "Turn the plan page into the roadmap overview".

---

### Task 8: Gate test UI and result page

**Files:**
- Create: `src/app/(main)/roadmap/gate/page.tsx`
- Create: `src/app/(main)/roadmap/gate/GateRunner.tsx` (client)
- Create: `src/app/(main)/roadmap/gate/[id]/page.tsx` (result)
- Create: `src/app/(main)/roadmap/gate/[id]/Regrade.tsx` (client button)

**Behaviour:**
- The gate page renders `pickGateForm(rm)` when `canTakeGate(rm, date).ok`. Otherwise it shows the Thai reason with links.
- `attemptId` is `newSeed()`, kept in URL `?a=` like the ladder seed, so a refresh does not create a new attempt.
- Sections run in order: listening, reading, use, writing, speaking. A progress bar shows the current section.
  - **Listening:** plays the whole dialogue at the stage rate. Replay is allowed up to 2 times. Then the questions, then the dictations.
  - **Reading:** passage plus questions.
  - **Use:** choice questions.
  - **Writing:** textarea.
  - **Speaking:** `SpeechRecorder` with a typing fallback.
- Submit calls `submitGate`, then routes to `/roadmap/gate/<id>`.
- Result page:
  - Shows the 5 section percentages against the 75% and 60% lines, and the AI feedback for writing and speaking (reuse `FeedbackView`).
  - **Passed:** a celebration and a link to the next stage.
  - **Failed:** the remedial plan (skills, units, task checklist, `until` date) in encouraging Thai.
  - **pending-ai:** "รอ AI ตรวจ" and the "ตรวจอีกครั้ง" button (`regradeGate`).

- [ ] **Step 1: Build the pages.** For local testing, add one temporary fixture form under `src/content/roadmap/stage1/f-dev.ts`, tied to units s1u01–s1u03. Delete it in Task 10.
- [ ] **Step 2: Verify in the browser locally.**
  - **Pass path:** mark all stage units passed in `.data/db.json`. Run with AI disabled: unset `ANTHROPIC_API_KEY` in `.env.local` → the result is `pending-ai`. Then re-enable the key and press "ตรวจอีกครั้ง" → the result is graded.
  - **Fail path:** answer badly → a remedial plan appears, and the home page's main task becomes `remedial`.
  - **Refresh:** reload the submit URL → still one attempt in `.data/db.json`.
- [ ] **Step 3: Run** `npx tsc --noEmit`, `npx eslint src` and `npm test`. Expected: clean.
- [ ] **Step 4: Commit** "Add the stage gate test and result page".

---

### Task 9: Stage 1 content, units 4–10

**Files:**
- Create: `src/content/roadmap/stage1/u04.ts` … `u10.ts`
- Modify: `src/content/roadmap/stage1/index.ts`

Same content rules as Task 6.

| Unit | Title | Focus |
|---|---|---|
| s1u04 | My job and my day | Daily routine at work. Grammar: present simple, always/usually/sometimes |
| s1u05 | My workplace | Site places: office, server room, loading dock, generator room, gate. Grammar: there is/are, prepositions of place |
| s1u06 | People on the project | Client, contractor, vendor, engineer, site manager. Grammar: he/she/they, have/has |
| s1u07 | Making appointments | Free or busy, suggest a time, confirm. Grammar: can/can't, Let's… |
| s1u08 | Simple requests | Send, check, sign, call back. Grammar: Can you…? / Please…, imperatives |
| s1u09 | What happened? | Delivered, finished, started, was/were late. Grammar: past simple of regular verbs plus was/were |
| s1u10 | Short emails and messages | Subject line, greeting, confirm, attach, thank. Grammar: I'm writing to…, Please find…, Thanks for… |

- [ ] **Step 1: Write the units in pairs, running `npm test` after each pair.** Expected: PASS.
- [ ] **Step 2: Spot-check s1u07 and s1u10 in the browser** (all 5 steps render).
- [ ] **Step 3: Commit** "Add Stage 1 units 4–10".

---

### Task 10: Stage 1 gate forms

**Files:**
- Create: `src/content/roadmap/stage1/gates.ts` (`s1f1`, `s1f2`, `s1f3`)
- Delete: `src/content/roadmap/stage1/f-dev.ts`
- Modify: `src/content/roadmap/stage1/index.ts`

**Rules:**
- Each form tests the stage 1 can-do list (spec §5, stage 1) across all 10 units. Each `unit` reference names the unit the item comes from.
- Listening: one new dialogue (not reused from any unit) of 8–10 lines, 6 questions and 2 dictations.
- Reading: one short work email or notice of 60–90 words and 5 questions.
- Use: 10 items.
- Writing: a 30–50-word email task.
- Speaking: a "1-minute self-introduction" task with a checklist. This differs per form; for example s1f2 adds stating your working hours, and s1f3 adds asking someone to repeat.
- The three forms are parallel (same difficulty and coverage) with no shared items.

- [ ] **Step 1: Write the 3 forms.** Run `npm test`. Expected: PASS. The content test checks unit references and option counts.
- [ ] **Step 2: Take `s1f1` once in the browser end to end**, with the AI key set in `.env.local`.
- [ ] **Step 3: Commit** "Add Stage 1 gate test forms".

---

### Task 11: Release

- [ ] **Step 1: Run everything.**
  - `npm test`, `npx tsc --noEmit`, `npx eslint src`, then `npx next build` (stop the dev server first).
  - Expected: all pass, and the build lists `/roadmap/unit/[id]`, `/roadmap/gate`, `/roadmap/gate/[id]`.
- [ ] **Step 2: Push:** `git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push origin main`.
  - Wait for the Vercel commit status to show `success`, via `gh api repos/yhingg/lexiladder/commits/<sha>/status`.
- [ ] **Step 3: Production check.**
  - `curl` `/plan` → 307 to `/login`.
  - Ask the learner to log in and open `/plan`.
  - Confirm the start stage matches their placement result. If it is stage 2 or 3, tell them, because phase 1 content then needs to be re-targeted (spec §5).
