import type { AuditReport } from "@/lib/types";
import ScoreBadge from "./ScoreBadge";

type Props = { report: AuditReport };

export default function AuditReportView({ report }: Props) {
  const { scores, insights, page, performance } = report;

  const priorityColor: Record<string, string> = {
    high: "bg-rose-100 text-rose-800 border-rose-200",
    medium: "bg-amber-100 text-amber-800 border-amber-200",
    low: "bg-emerald-100 text-emerald-800 border-emerald-200",
  };

  return (
    <div className="space-y-8">
      <header className="rounded-2xl border border-ink-100 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-ink-500">Audited</p>
            <a
              href={report.url}
              target="_blank"
              rel="noreferrer"
              className="break-all text-lg font-semibold text-ink-900 hover:text-accent"
            >
              {page.finalUrl}
            </a>
            <p className="mt-1 text-xs text-ink-300">
              Reviewed by {report.modelUsed} · {new Date(report.fetchedAt).toLocaleString()}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs uppercase tracking-wide text-ink-500">Overall</p>
              <p className="text-3xl font-bold text-ink-900">{scores.overall}<span className="text-base text-ink-300">/100</span></p>
            </div>
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-full border-4 ${
                scores.overall >= 80 ? "border-emerald-500" : scores.overall >= 60 ? "border-amber-500" : "border-rose-500"
              }`}
              aria-hidden
            >
              <span className="text-base font-semibold">{scores.overall}</span>
            </div>
          </div>
        </div>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ScoreBadge label="Value prop" score={scores.valueProp} description={insights.valueProp} />
        <ScoreBadge label="CTA strength" score={scores.cta} description={insights.cta} />
        <ScoreBadge label="Copy clarity" score={scores.copyClarity} description={insights.copyClarity} />
        <ScoreBadge label="Trust signals" score={scores.trustSignals} description={insights.trustSignals} />
      </section>

      <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-ink-900">Recommendations</h2>
        <ol className="mt-4 space-y-4">
          {insights.recommendations.map((rec, i) => (
            <li key={i} className="flex gap-3">
              <span
                className={`mt-0.5 inline-flex h-6 shrink-0 items-center rounded-full border px-2 text-[10px] font-semibold uppercase tracking-wide ${priorityColor[rec.priority] ?? priorityColor.medium}`}
              >
                {rec.priority}
              </span>
              <div>
                <p className="font-medium text-ink-900">{rec.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-ink-700">{rec.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-ink-100 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-ink-900">Friction points</h2>
          {insights.friction.length ? (
            <ul className="mt-4 space-y-2 text-sm text-ink-700">
              {insights.friction.map((f, i) => (
                <li key={i} className="flex gap-2">
                  <span aria-hidden className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                  {f}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-ink-500">No major friction detected.</p>
          )}
        </div>

        <div className="rounded-2xl border border-ink-100 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-ink-900">Page snapshot</h2>
          <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            <Stat label="Title" value={page.title || "—"} />
            <Stat label="H1" value={page.h1[0] || "—"} />
            <Stat label="Word count" value={String(page.wordCount)} />
            <Stat label="Primary CTA" value={page.primaryCta || "—"} />
            <Stat label="Images" value={`${page.imageCount} (${page.imagesMissingAlt} no alt)`} />
            <Stat label="Forms" value={String(page.formCount)} />
          </dl>
        </div>
      </section>

      {performance.source === "pagespeed" ? (
        <section className="rounded-2xl border border-ink-100 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-ink-900">Core Web Vitals (mobile)</h2>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Metric label="Performance" value={performance.score != null ? `${performance.score}/100` : "—"} />
            <Metric label="LCP" value={performance.lcpSeconds != null ? `${performance.lcpSeconds.toFixed(2)}s` : "—"} />
            <Metric label="CLS" value={performance.cls != null ? performance.cls.toFixed(2) : "—"} />
            <Metric label="INP" value={performance.inpMs != null ? `${Math.round(performance.inpMs)}ms` : "—"} />
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-dashed border-ink-100 bg-ink-100/40 p-6 text-sm text-ink-500">
          Performance data unavailable: {performance.note}
        </section>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-ink-500">{label}</dt>
      <dd className="truncate font-medium text-ink-900" title={value}>
        {value}
      </dd>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-ink-100/60 p-3">
      <p className="text-xs uppercase tracking-wide text-ink-500">{label}</p>
      <p className="text-lg font-semibold text-ink-900">{value}</p>
    </div>
  );
}
