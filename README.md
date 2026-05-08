# Landing Page Auditor

> Paste a URL → get an AI-powered conversion teardown in 30 seconds: value prop clarity, CTA strength, trust signals, Core Web Vitals, and prioritized recommendations you can ship this week.

Built as a portfolio piece to demonstrate growth thinking, conversion-rate-optimization fluency, and modern AI-app engineering.

## Why I built this

Most "landing page checkers" return a checklist of generic SEO/perf hits. Growth teams don't need another "your meta description is too long." They need an opinionated read on whether the page actually converts, written like a teardown from a senior marketer.

So I built one that scores four things growth teams actually argue about:

- **Value prop clarity** — does a stranger understand what this is in 5 seconds?
- **CTA strength** — is the primary action specific and obvious, or vague and buried?
- **Copy clarity** — scannable, jargon-free, written for the visitor?
- **Trust signals** — testimonials, customers, security, founder credibility?

Claude reads the page and writes a specific, prescriptive critique. Lighthouse covers the perf side. Both ship in one report.

## Features

- One-input UI: paste a URL, get a structured audit
- Four conversion sub-scores (1–10) + a weighted overall score (0–100)
- Specific, prioritized recommendations (high / medium / low) — not generic advice
- Friction-point list — concrete obstacles a visitor would hit
- Core Web Vitals (LCP, CLS, INP) pulled from Google PageSpeed Insights
- Page snapshot — title, H1, primary CTA, image alt coverage, form count
- Works for any public URL; auto-prefixes protocol; follows redirects

## How it works

```
URL  ─┬─►  fetch HTML + cheerio parse  ─┬─►  Claude (sonnet-4-6) scoring  ─┐
      └─►  PageSpeed Insights (mobile) ─┘                                   ├─►  AuditReport JSON
                                                                            ┘
```

The Claude call uses a single structured-JSON prompt with a defensive parser that recovers if the model drifts (extracts the first `{...}` block, validates required fields).

## Tech stack

- [Next.js 14](https://nextjs.org) (App Router) + TypeScript
- [Tailwind CSS](https://tailwindcss.com)
- [`@anthropic-ai/sdk`](https://www.npmjs.com/package/@anthropic-ai/sdk) for the Claude call
- [Cheerio](https://cheerio.js.org) for HTML parsing
- Google [PageSpeed Insights API](https://developers.google.com/speed/docs/insights/v5/get-started) (anonymous tier)

## Local setup

```bash
git clone https://github.com/derekcoleman/landing-page-auditor.git
cd landing-page-auditor
cp .env.example .env.local   # add your ANTHROPIC_API_KEY
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Configuration

| Env var              | Required | Default                | Notes |
| -------------------- | -------- | ---------------------- | ----- |
| `ANTHROPIC_API_KEY`  | yes      | —                      | Get one at [console.anthropic.com](https://console.anthropic.com) |
| `ANTHROPIC_MODEL`    | no       | `claude-sonnet-4-6`    | Swap to `claude-haiku-4-5-20251001` for ~5× cheaper, slightly lower quality |
| `PAGESPEED_API_KEY`  | no       | —                      | Anonymous PSI works for low traffic; key bumps quotas |

## Limitations & roadmap

- **JS-heavy SPAs:** the fetcher reads pre-render HTML only. For sites that hydrate critical copy client-side, swap in Playwright or a Browserless API.
- **Single-page audit:** doesn't yet crawl multiple pages in a funnel. Next: add a `/audit-funnel` route that takes 2–3 URLs.
- **No screenshot:** the UI describes the page; pairing it with a thumbnail (via Browserless or `puppeteer`) would close the loop.
- **No A/B suggestion engine:** a follow-up could ask Claude for two specific copy variants per high-priority rec, rendered side-by-side.

## License

MIT — use it, fork it, ship it.
