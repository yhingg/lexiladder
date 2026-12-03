import "server-only";
import { getStore } from "./db";
import { addDays, today } from "./date";
import { startStage } from "./ladder";
import { newRoadmap } from "./roadmap";
import type {
  CheckpointEntry,
  CustomWord,
  DayLog,
  LadderProgress,
  Mistake,
  PracticeLog,
  Profile,
  RoadmapProgress,
  SrsCard,
  TestResult,
  WorkEntry,
} from "./types";

export async function getProfile() {
  return (await getStore()).get<Profile>("profile");
}
export async function saveProfile(p: Profile) {
  await (await getStore()).set("profile", p);
}

export async function getTest(id: string) {
  return (await getStore()).get<TestResult>(`test:${id}`);
}
export async function saveTest(t: TestResult) {
  await (await getStore()).set(`test:${t.id}`, t);
}
export async function listTests(): Promise<TestResult[]> {
  const rows = await (await getStore()).list<TestResult>("test:");
  return rows.map((r) => r.value).sort((a, b) => a.at.localeCompare(b.at));
}

export async function getDay(date: string): Promise<DayLog> {
  return (await (await getStore()).get<DayLog>(`day:${date}`)) ?? { date, done: {} };
}
export async function listDays(): Promise<DayLog[]> {
  const rows = await (await getStore()).list<DayLog>("day:");
  return rows.map((r) => r.value).sort((a, b) => a.date.localeCompare(b.date));
}
export async function markDone(date: string, taskId: string, score?: number) {
  const store = await getStore();
  const day = await getDay(date);
  day.done[taskId] = { at: new Date().toISOString(), ...(score !== undefined ? { score } : {}) };
  await store.set(`day:${date}`, day);
}

// ── Spaced repetition (Leitner boxes) ──
const INTERVALS = [1, 2, 4, 7, 15, 30];

export async function getSrs(): Promise<Record<string, SrsCard>> {
  return (await (await getStore()).get<Record<string, SrsCard>>("srs")) ?? {};
}
export async function gradeCard(id: string, result: "known" | "learn" | "remembered" | "forgot") {
  const store = await getStore();
  const srs = await getSrs();
  const card = srs[id] ?? { id, box: 0, due: today() };
  if (result === "known") card.box = 3;
  else if (result === "learn") card.box = 0;
  else if (result === "remembered") card.box = Math.min(5, card.box + 1);
  else card.box = 0;
  card.due = addDays(today(), INTERVALS[card.box]);
  srs[id] = card;
  await store.set("srs", srs);
}

export async function getCustomWords(): Promise<CustomWord[]> {
  return (await (await getStore()).get<CustomWord[]>("words:custom")) ?? [];
}
export async function addCustomWords(words: Omit<CustomWord, "id" | "added">[]) {
  if (!words.length) return;
  const store = await getStore();
  const list = await getCustomWords();
  const srs = await getSrs();
  for (const w of words) {
    const id = crypto.randomUUID().slice(0, 8);
    list.push({ ...w, id, added: today() });
    srs[`c:${id}`] = { id: `c:${id}`, box: 0, due: addDays(today(), 1) };
  }
  await store.set("words:custom", list);
  await store.set("srs", srs);
}

// ── Mistakes ──
export async function getMistakes(): Promise<Mistake[]> {
  return (await (await getStore()).get<Mistake[]>("mistakes")) ?? [];
}
export async function addMistakes(items: Omit<Mistake, "at">[]) {
  if (!items.length) return;
  const store = await getStore();
  const list = await getMistakes();
  const at = new Date().toISOString();
  for (const m of items) {
    const i = list.findIndex((x) => x.key === m.key);
    if (i >= 0) list.splice(i, 1);
    list.push({ ...m, at });
  }
  await store.set("mistakes", list.slice(-150));
}
export async function removeMistakes(keys: string[]) {
  const store = await getStore();
  const list = await getMistakes();
  await store.set(
    "mistakes",
    list.filter((m) => !keys.includes(m.key)),
  );
}

// ── Writing / speaking work ──
export async function saveWork(w: WorkEntry) {
  await (await getStore()).set(`work:${w.id}`, w);
}
export async function getWork(id: string) {
  return (await getStore()).get<WorkEntry>(`work:${id}`);
}
export async function listWork(): Promise<WorkEntry[]> {
  const rows = await (await getStore()).list<WorkEntry>("work:");
  return rows.map((r) => r.value).sort((a, b) => b.at.localeCompare(a.at));
}
/** Practice retries of one source (`work:<id>`, `test:<id>`, `gate:<id>`), oldest first. */
export async function listRetries(src: string): Promise<WorkEntry[]> {
  return (await listWork()).filter((w) => w.retryOf === src).reverse();
}

// ── Checkpoints & practice logs ──
export async function saveCheckpoint(c: CheckpointEntry) {
  await (await getStore()).set(`checkpoint:${c.date}`, c);
}
export async function listCheckpoints(): Promise<CheckpointEntry[]> {
  const rows = await (await getStore()).list<CheckpointEntry>("checkpoint:");
  return rows.map((r) => r.value).sort((a, b) => a.date.localeCompare(b.date));
}
export async function savePractice(p: PracticeLog) {
  await (await getStore()).set(`practice:${p.date}:${p.kind}:${Date.now()}`, p);
}
export async function listPractice(): Promise<PracticeLog[]> {
  const rows = await (await getStore()).list<PracticeLog>("practice:");
  return rows.map((r) => r.value).sort((a, b) => b.date.localeCompare(a.date));
}

// ── Listening Ladder ──
export async function getLadder(): Promise<LadderProgress> {
  const saved = await (await getStore()).get<LadderProgress>("ladder:listening");
  if (saved) return saved;
  const profile = await getProfile();
  return { current: startStage(profile?.skills.listening), best: {}, attempts: [], missed: {} };
}
export async function saveLadder(p: LadderProgress) {
  await (await getStore()).set("ladder:listening", { ...p, attempts: p.attempts.slice(-200) });
}

// ── Career roadmap ──
/** Null until a placement test has created a profile. */
export async function getRoadmap(): Promise<RoadmapProgress | null> {
  const profile = await getProfile();
  if (!profile) return null;
  const saved = await (await getStore()).get<RoadmapProgress>("roadmap");
  return saved ?? newRoadmap(profile.skills);
}
export async function saveRoadmap(rm: RoadmapProgress) {
  await (await getStore()).set("roadmap", { ...rm, gates: rm.gates.slice(-50), reports: rm.reports.slice(-200) });
}

// ── AI call counter (per month) ──
export async function bumpAiUsage(calls = 1) {
  const store = await getStore();
  const key = `ai:usage:${today().slice(0, 7)}`;
  await store.set(key, ((await store.get<number>(key)) ?? 0) + calls);
}
export async function getAiUsage(month: string): Promise<number> {
  return (await (await getStore()).get<number>(`ai:usage:${month}`)) ?? 0;
}
