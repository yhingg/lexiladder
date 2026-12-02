import { LEVEL_INFO, LEVELS, SKILL_INFO, SKILLS, scoreToLevel, type LevelOrPre, type Skill } from "@/lib/cefr";

export function LevelBadge({ level, size = "md" }: { level: LevelOrPre; size?: "sm" | "md" | "lg" }) {
  const color = LEVEL_INFO[level].color;
  const cls =
    size === "lg" ? "px-3 py-1 text-2xl" : size === "sm" ? "px-1.5 py-0.5 text-[11px]" : "px-2 py-0.5 text-sm";
  return (
    <span
      className={`inline-flex items-center rounded-lg font-bold tabular-nums ${cls}`}
      style={{ background: `${color}1f`, color }}
    >
      {level}
    </span>
  );
}

/** Horizontal ladder A1→C2 with one marker per skill at its ladder score. */
export function SkillLadder({ scores, target }: { scores: Record<Skill, number>; target?: LevelOrPre }) {
  const pct = (s: number) => `${Math.max(0, Math.min(6, s)) / 6 * 100}%`;
  return (
    <div className="space-y-3">
      <div className="flex gap-3">
        <div className="w-25 shrink-0" />
        <div className="relative h-5 flex-1">
          {LEVELS.map((l, i) => (
            <div
              key={l}
              className="absolute -translate-x-1/2 text-[11px] font-bold"
              style={{ left: pct(i + 1), color: LEVEL_INFO[l].color }}
            >
              {l}
            </div>
          ))}
        </div>
        <div className="w-16 shrink-0" />
      </div>
      {SKILLS.map((s) => {
        const score = scores[s];
        const level = scoreToLevel(score);
        return (
          <div key={s} className="flex items-center gap-3">
            <div className="w-25 shrink-0 text-right text-xs leading-tight">
              <div className="font-semibold">{SKILL_INFO[s].en}</div>
              <div className="text-muted">{SKILL_INFO[s].th}</div>
            </div>
            <div className="relative h-3 flex-1 rounded-full bg-line/70">
              {LEVELS.map((l, i) => (
                <div key={l} className="absolute top-0 h-3 w-px bg-white" style={{ left: pct(i + 1) }} />
              ))}
              <div
                className="absolute top-0 left-0 h-3 rounded-full"
                style={{ width: pct(score), background: `linear-gradient(90deg, #a5b4fc, ${LEVEL_INFO[level].color})` }}
              />
              {target && target !== "Pre-A1" && (
                <div
                  className="absolute -top-1 h-5 w-0.5 rounded bg-accent"
                  style={{ left: pct(LEVELS.indexOf(target) + 1) }}
                  title={`Target ${target}`}
                />
              )}
            </div>
            <div className="w-16 shrink-0 text-right">
              <LevelBadge level={level} size="sm" />
              <span className="ml-1 text-[11px] text-muted tabular-nums">{score.toFixed(1)}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
