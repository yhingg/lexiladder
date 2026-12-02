import Link from "next/link";
import { BAND_INFO, LADDER, LADDER_MAX, type LadderBand } from "@/content/listening-ladder";
import { LevelBadge } from "@/components/Level";
import { getLadder } from "@/lib/store";
import { LADDER_PASS } from "@/lib/ladder";
import { formatThaiDate, isDate, today } from "@/lib/date";

const BANDS = Object.keys(BAND_INFO) as LadderBand[];

export default async function ListenPage({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  const { d } = await searchParams;
  const date = isDate(d) ? d : today();
  const progress = await getLadder();
  const finished = progress.current > LADDER_MAX;
  const current = LADDER[Math.min(progress.current, LADDER_MAX) - 1];
  const tries = progress.attempts.filter((a) => a.stage === current.n).length;
  const best = progress.best[String(current.n)];
  const recent = [...progress.attempts].reverse().slice(0, 6);
  const q = `?d=${date}`;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link href="/" className="text-sm text-muted hover:text-ink">
        ← วันนี้
      </Link>
      <div>
        <div className="eyebrow">Listening Ladder</div>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">ฝึกฟังทีละขั้น จากคำเดี่ยวจนถึงข่าวสั้น</h1>
        <p className="mt-2 text-sm text-muted">
          ผ่านขั้นละ {Math.round(LADDER_PASS * 100)}% ขึ้นไปจึงปลดล็อกขั้นถัดไป ถ้ายังไม่ผ่านให้ฝึกซ้ำได้ไม่จำกัด
          (ข้อที่พลาดจะถูกยกมาฝึกก่อนทุกครั้ง)
        </p>
      </div>

      {finished ? (
        <section className="card space-y-3 border-good/30 bg-good-soft">
          <h2 className="text-lg font-semibold">ผ่านครบทั้ง {LADDER_MAX} ขั้นแล้ว 🎉</h2>
          <p className="text-sm">
            ตอนนี้พร้อมฟังสื่อจริงแล้ว ฝึกต่อด้วยพอดแคสต์และคลิประดับของคุณทุกวัน
            หรือกลับไปทวนขั้นไหนก็ได้ด้านล่าง
          </p>
          <Link href={`/practice/listening${q}`} className="btn-primary">
            ฟังสื่อจริงต่อ →
          </Link>
        </section>
      ) : (
        <section className="card flex flex-wrap items-center gap-5">
          <div className="grid size-16 shrink-0 place-items-center rounded-2xl bg-brand text-2xl font-bold text-white">
            {current.n}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
              <span className="font-semibold tracking-wide uppercase">
                ขั้นปัจจุบัน · {BAND_INFO[current.band].th}
              </span>
              <LevelBadge level={current.level} size="sm" />
              <span>ความเร็ว {current.rate}×</span>
            </div>
            <div className="mt-1 text-lg font-semibold">
              {current.title} <span className="font-normal text-muted">· {current.th}</span>
            </div>
            <div className="text-sm text-muted">
              {tries ? `ฝึกแล้ว ${tries} รอบ · ดีที่สุด ${Math.round((best ?? 0) * 100)}%` : "ยังไม่เคยฝึกขั้นนี้"}
            </div>
          </div>
          <Link href={`/listen/${current.n}${q}`} className="btn-primary px-6 py-3 text-base">
            {tries ? "ฝึกต่อ" : "เริ่มขั้นนี้"} →
          </Link>
        </section>
      )}

      <section className="card">
        <h2 className="mb-3 text-sm font-semibold">ฟังแบบเด็ก ๆ: ทำแบบนี้ทุกขั้น</h2>
        <ol className="grid gap-3 text-sm sm:grid-cols-3">
          <li className="rounded-xl bg-paper p-3">
            <b>1. ฟังให้คุ้นหู</b>
            <div className="text-muted">ฟังก่อนโดยยังไม่ดูคำ แล้วค่อยเปิดดูความหมาย ฟังซ้ำกี่ครั้งก็ได้ ปุ่ม 🐢 = ช้าลง</div>
          </li>
          <li className="rounded-xl bg-paper p-3">
            <b>2. ฟังแล้วเลือก</b>
            <div className="text-muted">ไม่มีตัวหนังสือ ฟังแล้วเลือกความหมายที่ถูก ตอบผิดได้ ระบบจะบอกทันที</div>
          </li>
          <li className="rounded-xl bg-paper p-3">
            <b>3. ฟังแล้วพิมพ์</b>
            <div className="text-muted">ตั้งแต่ขั้น 9 ขึ้นไป พิมพ์สิ่งที่ได้ยิน คำที่ฟังไม่ออกจะเห็นชัดว่าเป็นคำไหน</div>
          </li>
        </ol>
        <p className="mt-3 text-sm text-muted">
          เคล็ดลับ: วันละ 15–20 นาทีทุกวันดีกว่าครั้งละนาน ๆ สัปดาห์ละครั้ง ถ้าฟังรู้เรื่องน้อยกว่า 80% แปลว่าขั้นนั้นยังยากไป
          ทวนขั้นก่อนหน้าได้เสมอ
        </p>
      </section>

      {BANDS.map((band) => (
        <section key={band}>
          <h2 className="mb-2 flex items-baseline gap-2 text-sm font-semibold">
            {BAND_INFO[band].th}
            <span className="font-normal text-muted">
              {BAND_INFO[band].en} · {BAND_INFO[band].range}
            </span>
          </h2>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {LADDER.filter((s) => s.band === band).map((s) => {
              const passed = s.n < progress.current;
              const isCurrent = s.n === progress.current;
              const locked = s.n > progress.current;
              const b = progress.best[String(s.n)];
              const body = (
                <>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold tabular-nums">ขั้น {s.n}</span>
                    <span>{passed ? "✓" : locked ? "🔒" : "▶"}</span>
                  </div>
                  <div className="mt-1 truncate text-sm font-medium">{s.th}</div>
                  <div className="text-xs text-muted">{b !== undefined ? `ดีที่สุด ${Math.round(b * 100)}%` : s.title}</div>
                </>
              );
              const cls = `block rounded-xl border p-3 transition ${
                passed
                  ? "border-good/30 bg-good-soft hover:border-good"
                  : isCurrent
                    ? "border-brand bg-white ring-2 ring-brand/20 hover:bg-brand-soft"
                    : "border-line bg-paper text-muted"
              }`;
              return locked ? (
                <div key={s.n} className={cls} aria-disabled>
                  {body}
                </div>
              ) : (
                <Link key={s.n} href={`/listen/${s.n}${q}`} className={cls}>
                  {body}
                </Link>
              );
            })}
          </div>
        </section>
      ))}

      {recent.length > 0 && (
        <section className="card">
          <h2 className="mb-3 text-sm font-semibold">รอบที่ฝึกล่าสุด</h2>
          <ul className="divide-y divide-line text-sm">
            {recent.map((a) => (
              <li key={a.at} className="flex items-center justify-between py-2">
                <span>
                  ขั้น {a.stage} · {LADDER[a.stage - 1]?.th}
                </span>
                <span className="flex items-center gap-3 text-muted">
                  {formatThaiDate(a.date)}
                  <b className={a.passed ? "text-good" : "text-bad"}>
                    {Math.round(a.pct * 100)}% {a.passed ? "ผ่าน" : "ยังไม่ผ่าน"}
                  </b>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="text-center text-sm text-muted">
        อยากฟังเพิ่ม? <Link href={`/practice/listening${q}`} className="text-brand hover:underline">ฟังสื่อจริงจากแหล่งที่แนะนำ</Link>
      </p>
    </div>
  );
}
