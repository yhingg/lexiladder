import { practiceLevel, scoreToLevel, SKILLS, type Level, type Skill } from "./cefr";
import { addDays, diffDays } from "./date";
import { grammarFor, type GrammarTopic } from "@/content/grammar";
import { speakingFor, writingFor, type Prompt } from "@/content/prompts";
import { WORDS, type Word } from "@/content/vocab";
import { LEVELS } from "./cefr";
import type { Profile } from "./types";

export type TaskKind =
  | "vocab"
  | "grammar"
  | "reading"
  | "listening"
  | "writing"
  | "speaking"
  | "checkpoint"
  | "review"
  | "reassess";

export interface Task {
  id: string;
  kind: TaskKind;
  title: string;
  th: string;
  minutes: number;
  href: string;
  level: Level;
  focus?: boolean;
}

export interface DayPlan {
  date: string;
  dayNumber: number; // 1–28 within the cycle
  week: number; // 1–4
  dayOfWeek: number; // 1–7
  tasks: Task[];
}

export const NEW_WORDS_PER_DAY = 8;
export const CYCLE_DAYS = 28;

export const KIND_META: Record<TaskKind, { icon: string; label: string }> = {
  vocab: { icon: "🔤", label: "Vocabulary" },
  grammar: { icon: "📐", label: "Grammar" },
  reading: { icon: "📖", label: "Reading" },
  listening: { icon: "🎧", label: "Listening" },
  writing: { icon: "✍️", label: "Writing" },
  speaking: { icon: "🗣️", label: "Speaking" },
  checkpoint: { icon: "✅", label: "Weekly checkpoint" },
  review: { icon: "🔁", label: "Review" },
  reassess: { icon: "🏁", label: "Reassessment" },
};

export function skillLevels(profile: Profile): Record<Skill, Level> {
  return Object.fromEntries(
    SKILLS.map((s) => [s, practiceLevel(scoreToLevel(profile.skills[s]))]),
  ) as Record<Skill, Level>;
}

export function weakestSkill(profile: Profile): Skill {
  return [...SKILLS].sort((a, b) => profile.skills[a] - profile.skills[b])[0];
}

export function weekGrammar(level: Level, week: number): GrammarTopic[] {
  const list = grammarFor(level);
  const i = (2 * (week - 1)) % list.length;
  return [list[i], list[(i + 1) % list.length]];
}

/** Ordered word stream starting at the practice level, then the levels above. */
function wordStream(level: Level): Word[] {
  const start = LEVELS.indexOf(level);
  return LEVELS.slice(start).flatMap((l) => WORDS.filter((w) => w.level === l));
}

/** New words introduced on a given plan day (Mon–Fri style days 1–5 of each week). */
export function newWordsFor(level: Level, week: number, dayOfWeek: number): Word[] {
  if (dayOfWeek > 5) return [];
  const index = (week - 1) * 5 + (dayOfWeek - 1);
  const stream = wordStream(level);
  return stream.slice(index * NEW_WORDS_PER_DAY, (index + 1) * NEW_WORDS_PER_DAY);
}

export function wordsForWeek(level: Level, week: number): Word[] {
  return [1, 2, 3, 4, 5].flatMap((d) => newWordsFor(level, week, d));
}

function promptFor(list: Prompt[], week: number, slot: number): Prompt {
  return list[(week * 2 + slot) % list.length];
}

export function cyclePosition(profile: Profile, date: string) {
  const offset = diffDays(profile.planStart, date);
  if (offset < 0) return null;
  const dayNumber = (offset % CYCLE_DAYS) + 1;
  return {
    dayNumber,
    week: Math.ceil(dayNumber / 7),
    dayOfWeek: ((dayNumber - 1) % 7) + 1,
    cycleOffset: Math.floor(offset / CYCLE_DAYS),
  };
}

export function dayPlan(profile: Profile, date: string): DayPlan | null {
  const pos = cyclePosition(profile, date);
  if (!pos) return null;
  const { dayNumber, week, dayOfWeek } = pos;
  const lv = skillLevels(profile);
  const q = `?d=${date}`;
  const tasks: Task[] = [];

  const add = (t: Omit<Task, "href"> & { href?: string }) =>
    tasks.push({ ...t, href: t.href ?? "/" });

  // Vocabulary every day: new words on days 1–5, review only on 6–7.
  add({
    id: "vocab",
    kind: "vocab",
    level: lv.use,
    minutes: dayOfWeek <= 5 ? 10 : 8,
    title: dayOfWeek <= 5 ? `Learn ${NEW_WORDS_PER_DAY} new words + review` : "Vocabulary review",
    th: dayOfWeek <= 5 ? `คำศัพท์ใหม่ ${NEW_WORDS_PER_DAY} คำ และทบทวนคำที่ถึงกำหนด` : "ทบทวนคำศัพท์ที่ถึงกำหนด (Spaced repetition)",
    href: `/vocab${q}`,
  });

  const [g1, g2] = weekGrammar(lv.use, week);
  const wPrompt = (slot: number) => promptFor(writingFor(lv.writing), week, slot);
  const sPrompt = (slot: number) => promptFor(speakingFor(lv.speaking), week, slot);

  const grammar = (g: GrammarTopic) =>
    add({ id: `grammar:${g.id}`, kind: "grammar", level: g.level, minutes: 15, title: g.title, th: "บทเรียนไวยากรณ์ + แบบฝึกหัด", href: `/grammar/${g.id}${q}` });
  const reading = (focus = false) =>
    add({ id: focus ? "reading:focus" : "reading", kind: "reading", level: lv.reading, minutes: 15, focus, title: `Read one ${lv.reading} article`, th: "อ่านบทความระดับคุณ 1 เรื่อง สรุป และเก็บคำศัพท์ใหม่", href: `/practice/reading${q}${focus ? "&t=reading:focus" : ""}` });
  const listening = (focus = false) =>
    add({ id: focus ? "listening:focus" : "listening", kind: "listening", level: lv.listening, minutes: 15, focus, title: `Listen to one ${lv.listening} audio`, th: "ฟังคลิป/พอดแคสต์ระดับคุณ 1 ตอน สรุปใจความ", href: `/practice/listening${q}${focus ? "&t=listening:focus" : ""}` });
  const writing = (slot: number, focus = false) => {
    const p = wPrompt(slot);
    add({ id: focus ? "writing:focus" : "writing", kind: "writing", level: lv.writing, minutes: 20, focus, title: p.text, th: p.th, href: `/write${q}&p=${p.id}${focus ? "&t=writing:focus" : ""}` });
  };
  const speaking = (slot: number, focus = false) => {
    const p = sPrompt(slot);
    add({ id: focus ? "speaking:focus" : "speaking", kind: "speaking", level: lv.speaking, minutes: 10, focus, title: p.text, th: p.th, href: `/speak${q}&p=${p.id}${focus ? "&t=speaking:focus" : ""}` });
  };

  switch (dayOfWeek) {
    case 1: grammar(g1); listening(); break;
    case 2: reading(); speaking(0); break;
    case 3: grammar(g2); writing(0); break;
    case 4: listening(); speaking(1); break;
    case 5: reading(); writing(1); break;
    case 6:
      if (week === 4) {
        add({ id: "reassess", kind: "reassess", level: lv.use, minutes: 50, title: "Monthly reassessment (CEFR + IELTS estimate)", th: "สอบวัดระดับประจำรอบ 4 สัปดาห์ แล้วระบบจะปรับแผนให้ใหม่", href: "/test?mode=reassess" });
      } else {
        add({ id: "checkpoint", kind: "checkpoint", level: lv.use, minutes: 15, title: `Week ${week} checkpoint quiz`, th: "แบบทดสอบประจำสัปดาห์: ไวยากรณ์และคำศัพท์ที่เรียนสัปดาห์นี้", href: `/checkpoint${q}` });
      }
      break;
    case 7:
      add({ id: "review", kind: "review", level: lv.use, minutes: 10, title: "Fix your mistakes", th: "ทบทวนข้อที่เคยตอบผิด แล้วพักผ่อน", href: `/review${q}` });
      break;
  }

  // Extra practice for the weakest skill on days 2 and 4.
  if (dayOfWeek === 2 || dayOfWeek === 4) {
    const weak = weakestSkill(profile);
    const has = (k: TaskKind) => tasks.some((t) => t.kind === k);
    if (weak === "reading" && !has("reading")) reading(true);
    if (weak === "listening" && !has("listening")) listening(true);
    if (weak === "writing" && !has("writing")) writing(2, true);
    if (weak === "speaking" && !has("speaking")) speaking(2, true);
    if (weak === "use" && !has("review")) {
      add({ id: "review:focus", kind: "review", level: lv.use, minutes: 10, focus: true, title: "Extra grammar practice", th: "ฝึกไวยากรณ์เพิ่ม (จุดอ่อนของคุณ): ทำข้อที่เคยผิดซ้ำ", href: `/review${q}&t=review:focus` });
    }
  }

  return { date, dayNumber, week, dayOfWeek, tasks };
}

export function cycleDates(profile: Profile): string[] {
  return Array.from({ length: CYCLE_DAYS }, (_, i) => addDays(profile.planStart, i));
}
