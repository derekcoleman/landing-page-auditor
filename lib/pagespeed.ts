import type { PerformanceSummary } from "./types";

const PSI_ENDPOINT = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";

export async function fetchPerformance(url: string): Promise<PerformanceSummary> {
  const params = new URLSearchParams({
    url,
    strategy: "mobile",
    category: "performance",
  });
  const apiKey = process.env.PAGESPEED_API_KEY;
  if (apiKey) params.set("key", apiKey);

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30_000);
    const res = await fetch(`${PSI_ENDPOINT}?${params.toString()}`, {
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!res.ok) {
      return unavailable(`PageSpeed API returned ${res.status}`);
    }

    const data = await res.json();
    const audits = data?.lighthouseResult?.audits ?? {};
    const score = data?.lighthouseResult?.categories?.performance?.score;

    return {
      score: typeof score === "number" ? Math.round(score * 100) : null,
      lcpSeconds: parseSeconds(audits["largest-contentful-paint"]?.displayValue),
      cls: parseNumber(audits["cumulative-layout-shift"]?.displayValue),
      inpMs: parseMs(audits["interaction-to-next-paint"]?.displayValue),
      ttfbSeconds: parseSeconds(audits["server-response-time"]?.displayValue),
      source: "pagespeed",
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "unknown error";
    return unavailable(`PageSpeed request failed: ${message}`);
  }
}

function unavailable(note: string): PerformanceSummary {
  return {
    score: null,
    lcpSeconds: null,
    cls: null,
    inpMs: null,
    ttfbSeconds: null,
    source: "unavailable",
    note,
  };
}

function parseSeconds(value: string | undefined): number | null {
  if (!value) return null;
  const match = value.match(/([\d.]+)\s*(s|ms)/i);
  if (!match) return null;
  const num = parseFloat(match[1]);
  return match[2].toLowerCase() === "ms" ? num / 1000 : num;
}

function parseMs(value: string | undefined): number | null {
  if (!value) return null;
  const match = value.match(/([\d.]+)\s*(s|ms)/i);
  if (!match) return null;
  const num = parseFloat(match[1]);
  return match[2].toLowerCase() === "s" ? num * 1000 : num;
}

function parseNumber(value: string | undefined): number | null {
  if (!value) return null;
  const num = parseFloat(value);
  return Number.isFinite(num) ? num : null;
}
