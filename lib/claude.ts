import Anthropic from "@anthropic-ai/sdk";
import type { AuditInsights, AuditScores, PageSnapshot, PerformanceSummary } from "./types";

const DEFAULT_MODEL = "claude-sonnet-4-6";

const SYSTEM_PROMPT = `You are a senior growth marketer reviewing a landing page for conversion fitness.

You critique pages the way a head of growth would: concrete, specific, ruthless about clarity, and prescriptive about what to change. You ground every observation in the actual copy and structure provided to you — never invent details that are not present in the snapshot.

You always respond with a single JSON object that matches the requested schema. No prose, no markdown fences.

Scoring rubric (1-10 each):
- valueProp: how clearly the page communicates what the product is and who it's for, in the first impression.
- cta: how strong, specific, and prominent the primary call-to-action is.
- copyClarity: how scannable and jargon-free the copy is for the target reader.
- trustSignals: presence and quality of social proof, testimonials, customer logos, security/compliance signals, founder credibility.

Then compute "overall" as a weighted score 0-100 (round to integer): valueProp 30%, cta 25%, copyClarity 25%, trustSignals 20% — converted from /10 to /100.

Recommendations should be specific and actionable. Bad: "Improve your CTA." Good: "Replace 'Learn More' with a benefit-led CTA like 'See pricing for your team size' to set expectation and reduce click hesitation."

Friction points should be concrete obstacles a visitor would hit, in 5-12 words each.`;

const USER_TEMPLATE = (snapshot: PageSnapshot, perf: PerformanceSummary) => `Audit this landing page.

URL: ${snapshot.finalUrl}
Title: ${snapshot.title || "(none)"}
Meta description: ${snapshot.description || "(none)"}
H1s: ${snapshot.h1.join(" | ") || "(none)"}
H2s (first 12): ${snapshot.h2.join(" | ") || "(none)"}
Word count: ${snapshot.wordCount}
Images: ${snapshot.imageCount} (${snapshot.imagesMissingAlt} missing alt)
Links: ${snapshot.linkCount}
Forms on page: ${snapshot.formCount}
CTA candidates detected: ${snapshot.ctaCandidates.join(" | ") || "(none detected)"}
Performance: ${
  perf.source === "pagespeed"
    ? `Lighthouse perf ${perf.score ?? "?"}/100, LCP ${perf.lcpSeconds ?? "?"}s, CLS ${perf.cls ?? "?"}, INP ${perf.inpMs ?? "?"}ms`
    : `unavailable (${perf.note})`
}

Visible page text (truncated to 12k chars):
"""
${snapshot.visibleText}
"""

Return JSON exactly matching this TypeScript type, with no other commentary:

{
  "scores": {
    "overall": number,        // 0-100 integer
    "valueProp": number,      // 1-10
    "cta": number,            // 1-10
    "copyClarity": number,    // 1-10
    "trustSignals": number    // 1-10
  },
  "insights": {
    "valueProp": string,      // 1-2 sentence assessment
    "cta": string,            // 1-2 sentence assessment
    "copyClarity": string,    // 1-2 sentence assessment
    "trustSignals": string,   // 1-2 sentence assessment
    "friction": string[],     // 3-6 specific friction points
    "recommendations": [      // 4-6 prioritized recommendations
      { "priority": "high" | "medium" | "low", "title": string, "detail": string }
    ]
  }
}`;

export type ClaudeAuditResult = {
  scores: AuditScores;
  insights: AuditInsights;
  modelUsed: string;
};

export async function analyzeWithClaude(
  snapshot: PageSnapshot,
  perf: PerformanceSummary,
): Promise<ClaudeAuditResult> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY is not set. Add it to .env.local.");
  }

  const model = process.env.ANTHROPIC_MODEL || DEFAULT_MODEL;
  const client = new Anthropic({ apiKey });

  const message = await client.messages.create({
    model,
    max_tokens: 1500,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: USER_TEMPLATE(snapshot, perf) }],
  });

  const text = message.content
    .filter((block): block is Anthropic.TextBlock => block.type === "text")
    .map((b) => b.text)
    .join("");

  const parsed = parseJson(text);
  validate(parsed);

  return {
    scores: parsed.scores,
    insights: parsed.insights,
    modelUsed: model,
  };
}

function parseJson(raw: string): { scores: AuditScores; insights: AuditInsights } {
  const trimmed = raw.trim();
  const jsonStart = trimmed.indexOf("{");
  const jsonEnd = trimmed.lastIndexOf("}");
  if (jsonStart === -1 || jsonEnd === -1) {
    throw new Error("Claude response did not contain JSON.");
  }
  const slice = trimmed.slice(jsonStart, jsonEnd + 1);
  try {
    return JSON.parse(slice);
  } catch (err) {
    throw new Error(
      `Failed to parse JSON from Claude response: ${err instanceof Error ? err.message : "unknown"}`,
    );
  }
}

function validate(obj: { scores?: AuditScores; insights?: AuditInsights }): void {
  if (!obj?.scores || !obj?.insights) throw new Error("Audit response missing scores/insights.");
  const required: (keyof AuditScores)[] = ["overall", "valueProp", "cta", "copyClarity", "trustSignals"];
  for (const key of required) {
    if (typeof obj.scores[key] !== "number") throw new Error(`Scores.${key} missing or invalid.`);
  }
  if (!Array.isArray(obj.insights.recommendations)) throw new Error("Recommendations must be an array.");
}
