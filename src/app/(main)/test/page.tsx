import { buildTest } from "@/lib/placement";
import { newSeed } from "@/lib/quiz";
import { getProfile } from "@/lib/store";
import { AI_ENABLED } from "@/lib/ai";
import {
  PLACEMENT_SPEAKING_PROMPT,
  PLACEMENT_WRITING_PROMPT,
  SPEAKING_CAN_DO,
  WRITING_SELF_DESCRIPTORS,
} from "@/content/placement";
import { TestRunner } from "./TestRunner";

export default async function TestPage({ searchParams }: { searchParams: Promise<{ mode?: string; s?: string }> }) {
  const { mode, s } = await searchParams;
  const profile = await getProfile();
  const seed = s && /^[a-z0-9]{4,20}$/.test(s) ? s : newSeed();
  const test = buildTest(profile?.usedPassages ?? [], seed);

  return (
    <TestRunner
      mode={mode === "reassess" && profile ? "reassess" : "placement"}
      test={test}
      aiEnabled={AI_ENABLED}
      writingPrompt={PLACEMENT_WRITING_PROMPT}
      speakingPrompt={PLACEMENT_SPEAKING_PROMPT}
      canDo={SPEAKING_CAN_DO}
      writingSelf={WRITING_SELF_DESCRIPTORS}
    />
  );
}
