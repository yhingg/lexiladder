# Speaking Retry Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let the learner say a speaking answer again using the AI's advice. Retries are graded, but they never count. Every stage-test result gets listed on /progress.

**Architecture:**
- A source reference (`work:<id>`, `test:<id>`, `gate:<attemptId>`) is resolved server-side into the question, the first answer, the first feedback and the target level.
- A `/retry` page and a `submitRetry` action save each retry as a `WorkEntry` with `retryOf`.
- Result pages link to `/retry` and list their retries.

**Tech Stack:** Next.js 16 (async `params`/`searchParams`), server actions, Vitest, Tailwind v4 utilities (card, btn-primary, btn-ghost, eyebrow).

**Spec:** `docs/superpowers/specs/2026-12-03-speaking-retry-design.md`

## Global Constraints

- The first attempt is the only one that counts. A retry must not call `markDone`, `recordStep`, `saveRoadmap`, `saveProfile` or `addMistakes`.
- Retries are speaking only, and they always point at the original source, never at another retry.
- Work happens on `main`. Before each commit, run `npx tsc --noEmit`, `npx eslint src` and `npm test`. Do not push.
- Commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **A malformed or unknown `src`** (a deleted work entry, writing work, a test without speaking, a gate whose form was removed): `/retry` shows a "ไม่พบ…" card with a link to /progress and never crashes. This is pinned in Task 1.
2. **A retry of a retry:** its `src` resolves to null, and the retry page's button points at `retryOf`. This is pinned in Task 1.
3. **AI off or failing:** the retry is still saved without feedback, and the page shows the text. This is pinned in Task 2.
4. **A double click on submit:** it is guarded by `useTransition` pending state, the same as `WorkEditor`. Check this in Task 3's browser pass.
5. **A pending-ai gate attempt with no speaking feedback:** the advice box falls back to showing the first answer. This is pinned in Task 1, where `firstFeedback` is undefined.

---

### Task 1: Retry sources

**Files:**
- Modify: `src/lib/types.ts` (add `retryOf?: string` to `WorkEntry`), `src/lib/store.ts`
- Create: `src/lib/retry.ts`, `src/lib/retry.test.ts` (it mocks `server-only` and `@/lib/db` like `actions.test.ts`, and roadmap content via `mockRoadmapContent`)

**Interfaces:**
- Produces, in `store.ts`: `listRetries(src: string): Promise<WorkEntry[]>`. It returns the work entries with `retryOf === src`, oldest first.
- Produces, in `retry.ts`:
  - `export type RetrySource = { src: string; kind: "work" | "test" | "gate"; promptText: string; firstText: string; firstFeedback?: Feedback; level: Level; backHref: string }`
  - `isRetrySrc(src: unknown): src is string`, which tests `/^(work|test|gate):[\w-]{1,80}$/`.
  - `resolveRetrySource(src: string): Promise<RetrySource | null>`, with these rules:
    - **work:** the entry must exist, have `kind === "speaking"` and no `retryOf`. Use its `promptText`, `text`, `feedback` and `level`. `backHref` is `/work/<id>`.
    - **test:** `getTest(id)` must have `speaking`. Use `speaking.prompt`, `speaking.transcript` and `speaking.feedback`. `level` is `skills.speaking.level`, with `"Pre-A1"` mapped to `"A1"`. `backHref` is `/test/result/<id>`.
    - **gate:** the attempt must be in `getRoadmap().gates`, and `findGateForm(attempt.formId)` must exist. Use `form.speaking.text`, `attempt.speaking.text` and `attempt.speaking.feedback`. `level` is `stageInfo(attempt.stage).endLevel`. `backHref` is `/roadmap/gate/<id>`.
    - Anything else gives `null`.

- [ ] **Step 1: Write the failing tests**

```ts
it("resolves a speaking work entry", async () => { /* seed work:w1 speaking with feedback */
  expect(await resolveRetrySource("work:w1")).toMatchObject({ kind: "work", promptText: "Q", firstText: "A", level: "A2", backHref: "/work/w1" });
});
it("rejects writing work, retries and unknown ids", async () => {
  // work:w2 writing, work:w3 has retryOf
  for (const s of ["work:w2", "work:w3", "work:nope", "test:nope", "gate:nope", "bad"]) expect(await resolveRetrySource(s)).toBeNull();
});
it("resolves placement speaking and maps Pre-A1 to A1", async () => { /* seed test:t1, skills.speaking.level "Pre-A1" */
  expect(await resolveRetrySource("test:t1")).toMatchObject({ kind: "test", level: "A1", backHref: "/test/result/t1" });
});
it("resolves a gate attempt without feedback and drops one whose form is gone", async () => {
  // roadmap gates: g1 formId "s1f1" no speaking feedback; g2 formId "zzz"
  expect(await resolveRetrySource("gate:g1")).toMatchObject({ kind: "gate", firstFeedback: undefined, level: "A2" });
  expect(await resolveRetrySource("gate:g2")).toBeNull();
});
it("lists retries of one source oldest first", async () => {
  expect((await listRetries("work:w1")).map((w) => w.id)).toEqual(["r1", "r2"]);
});
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `npx vitest run src/lib/retry.test.ts`

Expected: FAIL, because the module is not found.

- [ ] **Step 3: Implement `listRetries`, `isRetrySrc` and `resolveRetrySource` as specified**

- [ ] **Step 4: Run the full suite**

Run: `npm test`

Expected: PASS.

- [ ] **Step 5: Commit**

Message: "Resolve speaking retry sources"

### Task 2: `submitRetry` and the retry-aware grading prompt

**Files:**
- Modify: `src/lib/ai.ts`, `src/app/actions.ts`
- Test: `src/app/actions.test.ts`

**Interfaces:**
- Consumes: `isRetrySrc` and `resolveRetrySource` from Task 1.
- Produces:
  - `assess` opts gain `previous?: { text: string; feedback?: Feedback }`. When it is set, the user message adds a block: "This is a retry after feedback." followed by `<previous_answer>`, and `<previous_advice>` (the improvements, joined) when feedback exists. It ends with: "Score only this answer. In summary_th, say which pieces of the previous advice the learner applied."
  - `submitRetry(opts: { src: string; text: string; date: string }): Promise<{ id?: string; error?: string }>`, with these rules:
    - An invalid or unresolvable `src` gives the error "ไม่พบงานต้นฉบับ".
    - Fewer than 5 words gives the same message `submitWork` uses.
    - When `AI_ENABLED`, call `bumpAiUsage()` and then `assess({ kind: "speaking", prompt: promptText, text, targetLevel: level, previous: { text: firstText, feedback: firstFeedback } })`. On failure, keep `error` the same as in `submitWork`.
    - Save a `WorkEntry`: id `${date}-retry-${Date.now().toString(36)}`, `kind "speaking"`, `promptId: src`, `promptText`, `level`, `retryOf: src`.
    - Call `revalidatePath("/", "layout")`. Nothing else is written.

- [ ] **Step 1: Write the failing tests**

```ts
it("saves a retry that counts for nothing", async () => {
  seed(); mem.set("work:w1", speakingWork);
  const nonWork = () => [...mem.entries()].filter(([k]) => !k.startsWith("work:"));
  const before = structuredClone(nonWork());
  assess.mockResolvedValue(feedback(2.4));
  const r = await submitRetry({ src: "work:w1", date: "2026-12-03", text: "Hello my name is Niran and I work at a data center." });
  expect(mem.get(`work:${r.id}`)).toMatchObject({ retryOf: "work:w1", kind: "speaking", promptText: speakingWork.promptText });
  expect(nonWork()).toEqual(before); // roadmap, profile and day logs untouched
  expect(assess.mock.calls[0][0].previous).toEqual({ text: speakingWork.text, feedback: speakingWork.feedback });
});
it("refuses an unknown source and short answers", async () => {
  seed();
  expect(await submitRetry({ src: "work:nope", date: "2026-12-03", text: "one two three four five" })).toEqual({ error: "ไม่พบงานต้นฉบับ" });
  mem.set("work:w1", speakingWork);
  expect((await submitRetry({ src: "work:w1", date: "2026-12-03", text: "too short" })).error).toBeTruthy();
});
it("saves the retry without feedback when AI fails", async () => {
  seed(); mem.set("work:w1", speakingWork); assess.mockRejectedValue(new Error("down"));
  const r = await submitRetry({ src: "work:w1", date: "2026-12-03", text: "Hello my name is Niran and I work at a data center." });
  expect(r.id).toBeTruthy(); expect(r.error).toBeTruthy();
  expect((mem.get(`work:${r.id}`) as WorkEntry).feedback).toBeUndefined();
});
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `npx vitest run src/app/actions.test.ts`

Expected: FAIL, because `submitRetry` is not exported.

- [ ] **Step 3: Implement as specified**

- [ ] **Step 4: Run** `npx tsc --noEmit`, `npx eslint src` **and** `npm test`

Expected: all clean.

- [ ] **Step 5: Commit**

Message: "Add speaking retries that are graded but never counted"

### Task 3: Retry page, buttons, history

**Files:**
- Create: `src/app/(main)/retry/page.tsx` and `src/app/(main)/retry/RetryEditor.tsx` (client)
- Modify:
  - `src/app/(main)/work/[id]/page.tsx`
  - `src/app/(main)/test/result/[id]/page.tsx`
  - `src/app/(main)/roadmap/gate/[id]/page.tsx`
  - `src/app/(main)/progress/page.tsx`

**Interfaces:**
- Consumes: `resolveRetrySource`, `listRetries` and `submitRetry`.
- **`/retry?src=&d=` page:**
  - When `resolveRetrySource` returns null, show a "ไม่พบงานต้นฉบับ" card with a link to /progress.
  - Otherwise show:
    - the eyebrow "🔁 ฝึกพูดซ้ำ · ไม่นับคะแนน";
    - the question;
    - an advice card. With feedback it shows `improvements`, then `corrections` as original → corrected, then `improved_version`. Without feedback it shows "คำตอบครั้งแรก: …".
    - `<RetryEditor src date>`.
- **`RetryEditor`:** holds `SpeechRecorder` value state. The submit button is disabled while pending or under 5 words. It calls `submitRetry` inside try/catch and then runs `router.push(\`/work/${id}${error ? "?warn=1" : ""}\`)`.
- **`/work/[id]`:**
  - For speaking work with no `retryOf`, add the button `/retry?src=work:<id>` and a "ฝึกซ้ำแล้ว" list from `listRetries`.
  - For a retry (`retryOf` set):
    - show the tag "ฝึกซ้ำ · ไม่นับคะแนน";
    - show "ครั้งแรก X → ครั้งนี้ Y", using `feedback.score` with one decimal, when both exist;
    - add the button "พูดอีกครั้ง" to `/retry?src=<retryOf>`;
    - link back to the source's `backHref`, resolved from `retryOf`.
- **Test result and gate result pages:** add the same button and retries list under the speaking section, when `resolveRetrySource` returns non-null.
- **`/progress`:**
  - Filter `retryOf` entries out of the top-level work list.
  - Render the retries of each listed work entry under it, indented, with the tag "🔁 ฝึกซ้ำ" and no level badge.
  - Add a new card, "ผลสอบด่าน", listing `getRoadmap()?.gates`, newest first. Each row shows date, stage n, status (ผ่าน / ยังไม่ผ่าน / รอ AI ตรวจ) and overall %, and links to `/roadmap/gate/<id>`. Show "ยังไม่มีผลสอบด่าน" when the list is empty.

- [ ] **Step 1: Build the pages as specified**

- [ ] **Step 2: Verify**

Run: `npx tsc --noEmit`, `npx eslint src`, `npm test` and `npx next build`.

Expected: all clean.

- [ ] **Step 3: Browser pass on the local dev server (no AI key)**

Seed a speaking work entry, then check:
- the "/work → retry → submit" flow;
- the retry page with its tag;
- the nested row on /progress;
- the gate card;
- `/retry?src=bad`.

- [ ] **Step 4: Commit**

Message: "Add the speaking retry page, retry buttons and stage-test history"
