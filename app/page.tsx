"use client";

import { useState } from "react";
import AuditForm from "@/components/AuditForm";
import AuditReportView from "@/components/AuditReport";
import type { AuditReport } from "@/lib/types";

type Status = { kind: "idle" } | { kind: "loading" } | { kind: "error"; message: string } | { kind: "ready"; report: AuditReport };

export default function Home() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const runAudit = async (url: string) => {
    setStatus({ kind: "loading" });
    try {
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ kind: "error", message: data.detail || data.error || "Audit failed" });
        return;
      }
      setStatus({ kind: "ready", report: data });
    } catch (err) {
      setStatus({
        kind: "error",
        message: err instanceof Error ? err.message : "Network error",
      });
    }
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-4 py-10 sm:px-6 sm:py-14">
      <section className="gradient-mesh -mx-4 rounded-3xl px-4 py-12 sm:-mx-6 sm:px-10 sm:py-16">
        <p className="text-xs font-medium uppercase tracking-wide text-accent">Landing Page Auditor</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink-900 sm:text-5xl">
          Score any landing page on conversion fitness.
        </h1>
        <p className="mt-4 max-w-2xl text-base text-ink-700 sm:text-lg">
          Paste a URL. In 30 seconds you'll get an AI-powered teardown of value prop, CTA strength, trust signals, and
          Core Web Vitals — plus prioritized recommendations you can ship this week.
        </p>
        <div className="mt-8 max-w-2xl">
          <AuditForm loading={status.kind === "loading"} onSubmit={runAudit} />
        </div>
      </section>

      <section className="mt-10">
        {status.kind === "idle" ? <EmptyState /> : null}
        {status.kind === "loading" ? <LoadingState /> : null}
        {status.kind === "error" ? <ErrorState message={status.message} /> : null}
        {status.kind === "ready" ? <AuditReportView report={status.report} /> : null}
      </section>

      <footer className="mt-16 border-t border-ink-100 pt-6 text-xs text-ink-500">
        <p>
          Open-source on{" "}
          <a
            href="https://github.com/derekcoleman/landing-page-auditor"
            className="font-medium text-ink-700 underline-offset-2 hover:text-accent hover:underline"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
          . Built with Next.js, Claude, and Google PageSpeed Insights.
        </p>
      </footer>
    </main>
  );
}

function EmptyState() {
  const items = [
    {
      title: "Conversion-first scoring",
      body: "Four sub-scores aligned to what actually moves signups: value prop, CTA, copy clarity, trust.",
    },
    {
      title: "AI teardown, not a checklist",
      body: "Claude reads your page like a head of growth and writes specific, prescriptive recs.",
    },
    {
      title: "Core Web Vitals included",
      body: "Pulls real Lighthouse data so you see the perf side of conversion in the same report.",
    },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {items.map((item) => (
        <div key={item.title} className="rounded-xl border border-ink-100 bg-white p-5">
          <p className="text-sm font-semibold text-ink-900">{item.title}</p>
          <p className="mt-2 text-sm leading-relaxed text-ink-700">{item.body}</p>
        </div>
      ))}
    </div>
  );
}

function LoadingState() {
  const lines = [
    "Fetching page…",
    "Parsing copy and CTAs…",
    "Querying Lighthouse for Web Vitals…",
    "Asking Claude to score conversion fitness…",
  ];
  return (
    <div className="rounded-2xl border border-ink-100 bg-white p-8">
      <div className="h-2 w-full overflow-hidden rounded-full bg-ink-100">
        <div className="h-full w-1/3 animate-pulse-slow rounded-full bg-accent" />
      </div>
      <ul className="mt-6 space-y-2 text-sm text-ink-700">
        {lines.map((line) => (
          <li key={line} className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" /> {line}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900">
      <p className="font-semibold">Audit failed</p>
      <p className="mt-1 leading-relaxed">{message}</p>
    </div>
  );
}
