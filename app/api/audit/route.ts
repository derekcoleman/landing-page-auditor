import { NextResponse } from "next/server";
import { fetchPage } from "@/lib/fetcher";
import { fetchPerformance } from "@/lib/pagespeed";
import { analyzeWithClaude } from "@/lib/claude";
import type { AuditError, AuditReport } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request): Promise<NextResponse<AuditReport | AuditError>> {
  let body: { url?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const url = body.url?.trim();
  if (!url) {
    return NextResponse.json({ error: "Missing url" }, { status: 400 });
  }

  try {
    const snapshot = await fetchPage(url);
    const [perf, ai] = await Promise.all([
      fetchPerformance(snapshot.finalUrl),
      analyzeWithClaude(snapshot, {
        score: null,
        lcpSeconds: null,
        cls: null,
        inpMs: null,
        ttfbSeconds: null,
        source: "unavailable",
      }),
    ]);

    const { visibleText: _visibleText, ctaCandidates: _ctaCandidates, ...page } = snapshot;

    const report: AuditReport = {
      url: snapshot.url,
      fetchedAt: new Date().toISOString(),
      page,
      performance: perf,
      scores: ai.scores,
      insights: ai.insights,
      modelUsed: ai.modelUsed,
    };

    return NextResponse.json(report);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: "Audit failed", detail: message },
      { status: 500 },
    );
  }
}
