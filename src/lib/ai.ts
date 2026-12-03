import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import type { Feedback } from "./types";

export const AI_ENABLED = !!process.env.ANTHROPIC_API_KEY;

const FeedbackSchema = z.object({
  cefr: z.enum(["Pre-A1", "A1", "A2", "B1", "B2", "C1", "C2"]),
  score: z
    .number()
    .describe("Fine-grained ladder score: 0 = Pre-A1, 1 = A1, 2 = A2, 3 = B1, 4 = B2, 5 = C1, 6 = C2. Use one decimal, e.g. 3.4 = solid B1."),
  ielts_band: z.number().describe("Estimated IELTS band for this skill, in steps of 0.5"),
  criteria: z.object({
    task: z.string().describe("Thai comment on Task Achievement/Response (or Fluency for speaking)"),
    coherence: z.string().describe("Thai comment on Coherence & Cohesion"),
    lexical: z.string().describe("Thai comment on Lexical Resource"),
    grammar: z.string().describe("Thai comment on Grammatical Range & Accuracy"),
  }),
  strengths: z.array(z.string()).describe("2–4 strengths, in Thai"),
  improvements: z.array(z.string()).describe("2–4 most important things to improve next, in Thai, concrete and actionable"),
  corrections: z
    .array(z.object({ original: z.string(), corrected: z.string(), why_th: z.string() }))
    .describe("Up to 8 of the most instructive errors: exact original phrase, corrected version, short Thai explanation"),
  improved_version: z.string().describe("The learner's text rewritten one CEFR level higher, keeping their ideas"),
  summary_th: z.string().describe("One or two sentence overall summary in Thai"),
});

const SYSTEM = `You are an experienced Cambridge/IELTS examiner and English teacher for a Thai adult learner.
Assess the learner's English strictly and consistently against the CEFR descriptors (A1–C2) and the public IELTS band descriptors.
Judge only the English shown. Length below the target, off-topic content, or memorised-looking text lowers the rating.
Write all explanations in Thai so the learner understands them; keep English examples in English.`;

let client: Anthropic | null = null;
function getClient(): Anthropic {
  client ??= new Anthropic();
  return client;
}

export async function assess(opts: {
  kind: "writing" | "speaking";
  prompt: string;
  text: string;
  targetLevel?: string;
  /** Set on a practice retry: the first answer and the advice it got. */
  previous?: { text: string; feedback?: Feedback };
}, request?: { timeout?: number; maxRetries?: number }): Promise<Feedback> {
  const what =
    opts.kind === "writing"
      ? "a piece of writing"
      : "a transcript of a spoken answer produced by browser speech recognition. Ignore punctuation and capitalisation, and do not judge pronunciation, which you cannot hear; assess fluency only from the length and connectedness of the speech";

  const response = await getClient().beta.messages.parse({
    model: "claude-opus-5-5",
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "medium", format: betaZodOutputFormat(FeedbackSchema) },
    system: SYSTEM,
    messages: [
      {
        role: "user",
        content: `Assess ${what}.

Task given to the learner:
<task>${opts.prompt}</task>
${opts.targetLevel ? `The learner is currently practising at CEFR ${opts.targetLevel}.` : ""}
${opts.previous ? retryBlock(opts.previous) : ""}

Learner's ${opts.kind === "writing" ? "text" : "transcript"}:
<answer>
${opts.text}
</answer>`,
      },
    ],
  }, request);

  if (response.stop_reason === "refusal") throw new Error("The AI declined to assess this text.");
  if (!response.parsed_output) throw new Error("The AI response could not be read. Please try again.");
  return response.parsed_output;
}

function retryBlock(previous: { text: string; feedback?: Feedback }): string {
  const fb = previous.feedback;
  // Everything the retry page showed the learner as advice: improvements, corrections and the model answer.
  const lines = fb
    ? [
        ...(fb.improvements ?? []),
        ...(fb.corrections ?? []).map((c) => `${c.original} → ${c.corrected}`),
        ...(fb.improved_version ? [`Improved version shown to the learner: ${fb.improved_version}`] : []),
      ]
    : [];
  const advice = lines.length
    ? `
Advice given after that answer:
<previous_advice>
${lines.join("\n")}
</previous_advice>`
    : "";
  return `This is a retry after feedback. The learner's previous answer to the same task:
<previous_answer>
${previous.text}
</previous_answer>${advice}
The learner was invited to use this advice, so do not lower the score for reusing phrases from the corrections or the improved version; judge how well they use them.
Score only the new answer below. In summary_th, say which pieces of the previous advice the learner applied.`;
}
