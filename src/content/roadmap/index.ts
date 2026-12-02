import type { Prompt } from "@/content/prompts";
import { STAGE1_GATES, STAGE1_UNITS } from "./stage1";
import { STAGES } from "./stages";
import type { GateForm, Unit, UnitWord } from "./types";

export { STAGES };
export type * from "./types";

export const UNITS: Unit[] = [...STAGE1_UNITS];
export const GATE_FORMS: GateForm[] = [...STAGE1_GATES];

export function stageInfo(stage: number) {
  return STAGES.find((s) => s.n === stage);
}

export function unitsFor(stage: number): Unit[] {
  return UNITS.filter((u) => u.stage === stage).sort((a, b) => a.n - b.n);
}

export function findUnit(id: string): Unit | undefined {
  return UNITS.find((u) => u.id === id);
}

export function gateFormsFor(stage: number): GateForm[] {
  return GATE_FORMS.filter((f) => f.stage === stage);
}

export function findGateForm(id: string): GateForm | undefined {
  return GATE_FORMS.find((f) => f.id === id);
}

/** SRS ids for unit words are `u:<unitId>#<i>`. */
export function findUnitWord(srsId: string): (UnitWord & { id: string; unit: Unit }) | undefined {
  const m = /^u:(s\du\d{2})#(\d+)$/.exec(srsId);
  if (!m) return undefined;
  const unit = findUnit(m[1]);
  const word = unit?.words[Number(m[2])];
  return unit && word ? { ...word, id: srsId, unit } : undefined;
}

export function unitPromptId(unitId: string): string {
  return `u:${unitId}:task`;
}

/** Lets the existing writing/speaking flow (`WorkEditor`, `submitWork`) treat a unit task as a prompt. */
export function findUnitPrompt(id: string): Prompt | undefined {
  const m = /^u:(s\du\d{2}):task$/.exec(id);
  const unit = m ? findUnit(m[1]) : undefined;
  if (!unit) return undefined;
  const level = stageInfo(unit.stage)?.endLevel ?? "A2";
  return { id, level, text: unit.task.text, th: unit.task.th };
}
