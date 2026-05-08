export type Priority = "high" | "medium" | "low";

export type PageSnapshot = {
  url: string;
  finalUrl: string;
  title: string;
  description: string;
  ogImage: string | null;
  h1: string[];
  h2: string[];
  wordCount: number;
  imageCount: number;
  imagesMissingAlt: number;
  linkCount: number;
  formCount: number;
  primaryCta: string | null;
  visibleText: string;
  ctaCandidates: string[];
};

export type PerformanceSummary = {
  score: number | null;
  lcpSeconds: number | null;
  cls: number | null;
  inpMs: number | null;
  ttfbSeconds: number | null;
  source: "pagespeed" | "unavailable";
  note?: string;
};

export type Recommendation = {
  priority: Priority;
  title: string;
  detail: string;
};

export type AuditScores = {
  overall: number;
  valueProp: number;
  cta: number;
  copyClarity: number;
  trustSignals: number;
};

export type AuditInsights = {
  valueProp: string;
  cta: string;
  copyClarity: string;
  trustSignals: string;
  friction: string[];
  recommendations: Recommendation[];
};

export type AuditReport = {
  url: string;
  fetchedAt: string;
  page: Omit<PageSnapshot, "visibleText" | "ctaCandidates">;
  performance: PerformanceSummary;
  scores: AuditScores;
  insights: AuditInsights;
  modelUsed: string;
};

export type AuditError = { error: string; detail?: string };
