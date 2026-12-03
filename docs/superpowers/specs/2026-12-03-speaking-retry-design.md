# Speak again with the AI's advice — short design

Status: approved by the owner on 2026-12-03. Work happens directly on `main`, as the owner asked.

## Intent

The learner finds the AI's advice after a speaking answer very helpful and wants to say the same answer again using that advice. They also want to read the result of every stage test, not only the latest one.

The owner's rule: **the score that counts is always the first attempt.** A retry made with the advice in hand is practice and never counts.

## Goals

- Add a "🔁 พูดอีกครั้งตามคำแนะนำ" button on three speaking results:
  - `/work/[id]` for speaking work, including unit "use" tasks. Writing work gets no button.
  - The speaking section of `/test/result/[id]` (placement and reassess).
  - The speaking section of `/roadmap/gate/[id]`.
- The button opens `/retry?src=<source>`. That page shows:
  - the original question;
  - the first attempt's advice next to the recorder: improvements, corrections, and the improved version.
  - With no AI feedback on the first attempt, it shows the first answer's text instead.
- **When a retry is submitted:**
  - AI grades it at the same target as the first attempt.
  - The AI is told this is a retry, and is given the previous answer and the previous advice. Its Thai summary says which advice was applied.
  - It is saved as a `WorkEntry` marked `retryOf: <source>`.
- **The retry result page** (`/work/[id]` for a retry) shows:
  - a "ฝึกซ้ำ" tag;
  - the first and the new score side by side;
  - a button to retry the same original again.

  Retries always point at the original, never at another retry.
- **Retries never count.** They make:
  - no `markDone`;
  - no unit step;
  - no change to skills, gate sections, remedial or roadmap.
- **History:**
  - Every source result page lists its retries.
  - In /progress, retries of a work entry sit under that entry with a "ฝึกซ้ำ" tag and no level badge.
- **A stage-test history section on /progress** lists every gate attempt: date, stage, status and overall %, each linking to `/roadmap/gate/[id]`.

## Non-goals

- No writing retries.
- No limit on the number of retries; each one costs one AI call, counted by `bumpAiUsage`.
- No change to how first attempts are graded or counted.

## Approaches

The approach is a single retry page fed by a source reference (`work:<id>`, `test:<id>` or `gate:<attemptId>`), saving retries as ordinary work entries with a `retryOf` marker. The other options were a separate retry store, or retry modes built into each result page. Both repeat the recorder and the grading in three places for no gain.

## Constraints

- AI grading can't run locally because there is no API key. Tests cover the rules: what counts, and what each source resolves to.
- The branch `feat/ai-plus-level-grading` also edits `assess` options. Whichever change lands second must merge with the other.

## Left to the builder

- The exact layout of the advice box and of the comparison, within the existing card and btn styles.
