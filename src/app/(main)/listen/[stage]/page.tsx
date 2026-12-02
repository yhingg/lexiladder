import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { BAND_INFO, LADDER_MAX } from "@/content/listening-ladder";
import { LevelBadge } from "@/components/Level";
import { getLadder } from "@/lib/store";
import { buildSession } from "@/lib/ladder";
import { newSeed } from "@/lib/quiz";
import { isDate, today } from "@/lib/date";
import { LadderRunner } from "./LadderRunner";

export default async function StagePage({
  params,
  searchParams,
}: {
  params: Promise<{ stage: string }>;
  searchParams: Promise<{ d?: string; r?: string }>;
}) {
  const [{ stage }, { d, r }] = await Promise.all([params, searchParams]);
  const n = Number(stage);
  if (!Number.isInteger(n) || n < 1 || n > LADDER_MAX) notFound();

  const date = isDate(d) ? d : today();
  const progress = await getLadder();
  if (n > progress.current) {
    return (
      <div className="mx-auto max-w-xl space-y-4 py-10 text-center">
        <div className="text-4xl">🔒</div>
        <h1 className="text-xl font-bold">ขั้น {n} ยังไม่ปลดล็อก</h1>
        <p className="text-muted">ผ่านขั้น {progress.current} ก่อน แล้วขั้นถัดไปจะเปิดให้อัตโนมัติ</p>
        <Link href={`/listen/${progress.current}?d=${date}`} className="btn-primary">
          ไปขั้น {progress.current}
        </Link>
      </div>
    );
  }

  // Keep the seed in the URL so the session survives the re-render after saving.
  if (!r || !/^[a-z0-9]{1,16}$/.test(r)) redirect(`/listen/${n}?d=${date}&r=${newSeed()}`);
  const seed = r;
  const session = buildSession(n, seed, progress.missed[String(n)] ?? []);
  if (!session) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link href={`/listen?d=${date}`} className="text-sm text-muted hover:text-ink">
        ← Listening Ladder
      </Link>
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="eyebrow">
            ขั้น {n}/{LADDER_MAX} · {BAND_INFO[session.stage.band].th}
          </span>
          <LevelBadge level={session.stage.level} size="sm" />
        </div>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">
          {session.stage.title} <span className="font-medium text-muted">· {session.stage.th}</span>
        </h1>
      </div>
      <LadderRunner key={seed} session={session} date={date} isCurrent={n === progress.current} />
    </div>
  );
}
