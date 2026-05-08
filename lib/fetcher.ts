import * as cheerio from "cheerio";
import type { PageSnapshot } from "./types";

const UA =
  "Mozilla/5.0 (compatible; LandingPageAuditor/1.0; +https://github.com/derekcoleman/landing-page-auditor)";

const CTA_HINTS = [
  "get started",
  "start free",
  "sign up",
  "sign in",
  "try free",
  "try it free",
  "try for free",
  "book a demo",
  "request a demo",
  "request demo",
  "schedule a demo",
  "schedule demo",
  "buy now",
  "shop now",
  "subscribe",
  "join",
  "join now",
  "download",
  "install",
  "get the app",
  "create account",
  "learn more",
];

export async function fetchPage(rawUrl: string): Promise<PageSnapshot> {
  const url = normalizeUrl(rawUrl);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);

  let res: Response;
  try {
    res = await fetch(url, {
      headers: {
        "User-Agent": UA,
        Accept: "text/html,application/xhtml+xml",
      },
      redirect: "follow",
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }

  if (!res.ok) {
    throw new Error(`Failed to fetch page (${res.status} ${res.statusText})`);
  }

  const html = await res.text();
  const $ = cheerio.load(html);

  $("script, style, noscript, svg, iframe").remove();

  const title = $("title").first().text().trim() || $('meta[property="og:title"]').attr("content") || "";
  const description =
    $('meta[name="description"]').attr("content")?.trim() ||
    $('meta[property="og:description"]').attr("content")?.trim() ||
    "";
  const ogImage = $('meta[property="og:image"]').attr("content") || null;

  const h1 = $("h1").map((_, el) => $(el).text().trim()).get().filter(Boolean);
  const h2 = $("h2").map((_, el) => $(el).text().trim()).get().filter(Boolean).slice(0, 12);

  const images = $("img");
  const imageCount = images.length;
  const imagesMissingAlt = images.filter((_, el) => !($(el).attr("alt") || "").trim()).length;

  const linkCount = $("a[href]").length;
  const formCount = $("form").length;

  const ctaCandidates = collectCtas($);
  const primaryCta = ctaCandidates[0] || null;

  const bodyText = ($("main").text() || $("body").text() || "")
    .replace(/\s+/g, " ")
    .trim();
  const wordCount = bodyText ? bodyText.split(/\s+/).length : 0;
  const visibleText = bodyText.slice(0, 12_000);

  return {
    url: rawUrl,
    finalUrl: res.url,
    title,
    description,
    ogImage,
    h1,
    h2,
    wordCount,
    imageCount,
    imagesMissingAlt,
    linkCount,
    formCount,
    primaryCta,
    visibleText,
    ctaCandidates,
  };
}

function normalizeUrl(input: string): string {
  let v = input.trim();
  if (!/^https?:\/\//i.test(v)) v = `https://${v}`;
  const u = new URL(v);
  return u.toString();
}

function collectCtas($: cheerio.CheerioAPI): string[] {
  const seen = new Set<string>();
  const out: string[] = [];

  const push = (text: string) => {
    const t = text.replace(/\s+/g, " ").trim();
    if (!t || t.length > 60 || seen.has(t.toLowerCase())) return;
    seen.add(t.toLowerCase());
    out.push(t);
  };

  $("button, a.btn, a.button, [role=button]").each((_, el) => push($(el).text()));

  $("a").each((_, el) => {
    const text = $(el).text().toLowerCase();
    if (CTA_HINTS.some((hint) => text.includes(hint))) push($(el).text());
  });

  return out.slice(0, 10);
}
