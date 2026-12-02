export type Pair = [en: string, th: string];

/** A sentence frame. `en` and `th` contain "___" slots; each example fills them. */
export interface Frame {
  en: string;
  th: string;
  examples: Pair[];
}

export interface UnitWord {
  word: string;
  pos: string;
  th: string;
  example: string;
}

export interface DialogueLine {
  who: "A" | "B";
  en: string;
  th: string;
}

export interface Dialogue {
  title: string;
  th: string;
  lines: DialogueLine[];
}

/** `options[0]` is always the correct answer; the UI shuffles. */
export type QuizItem =
  | { kind: "choice"; audio?: string; q: string; options: [string, string, string, string] }
  | { kind: "dictation"; audio: string };

export interface UnitTask {
  kind: "speaking" | "writing";
  text: string;
  th: string;
  checklist: string[];
}

export interface Unit {
  id: string;
  stage: number;
  n: number;
  title: string;
  th: string;
  canDo: string;
  frames: Frame[];
  words: UnitWord[];
  grammar: { title: string; th: string; examples: string[] };
  dialogues: Dialogue[];
  quiz: QuizItem[];
  task: UnitTask;
}

/** `options[0]` is correct. `unit` is the unit the item tests. */
export interface GateQuestion {
  q: string;
  options: [string, string, string, string];
  unit: string;
}

export interface GateForm {
  id: string;
  stage: number;
  listening: { dialogue: Dialogue; questions: GateQuestion[]; dictation: { audio: string; unit: string }[] };
  reading: { text: string; questions: GateQuestion[] };
  use: GateQuestion[];
  writing: UnitTask;
  speaking: UnitTask;
}

export interface StageInfo {
  n: number;
  levels: string;
  theme: string;
  th: string;
  canDo: string[];
  months: string;
  /** AI ladder score (0–6) that counts as 100% for writing/speaking in this stage's gate. */
  targetScore: number;
  /** Text-to-speech rate for this stage. */
  rate: number;
  /** CEFR level a learner reaches at the end of the stage; used as the AI target level. */
  endLevel: "A2" | "B1" | "B2" | "C1";
}
