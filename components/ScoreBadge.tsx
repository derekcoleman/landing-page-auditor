type Props = {
  label: string;
  score: number;
  scale?: 10 | 100;
  description?: string;
};

export default function ScoreBadge({ label, score, scale = 10, description }: Props) {
  const pct = scale === 100 ? score : score * 10;
  const color =
    pct >= 80 ? "bg-emerald-500" : pct >= 60 ? "bg-amber-500" : pct >= 40 ? "bg-orange-500" : "bg-rose-500";

  return (
    <div className="rounded-xl border border-ink-100 bg-white p-4 shadow-sm">
      <div className="flex items-baseline justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-ink-500">{label}</p>
        <p className="text-lg font-semibold text-ink-900">
          {score}
          <span className="text-sm text-ink-300">/{scale}</span>
        </p>
      </div>
      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-ink-100">
        <div className={`h-full ${color} transition-all`} style={{ width: `${Math.min(100, pct)}%` }} />
      </div>
      {description ? <p className="mt-3 text-sm leading-relaxed text-ink-700">{description}</p> : null}
    </div>
  );
}
