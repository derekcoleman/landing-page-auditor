"use client";

import { useState } from "react";

type Props = {
  loading: boolean;
  onSubmit: (url: string) => void;
};

const EXAMPLES = ["https://stripe.com", "https://linear.app", "https://vercel.com"];

export default function AuditForm({ loading, onSubmit }: Props) {
  const [url, setUrl] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || loading) return;
    onSubmit(url.trim());
  };

  return (
    <form onSubmit={submit} className="w-full">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          inputMode="url"
          autoComplete="url"
          spellCheck={false}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="yoursite.com or https://example.com/landing"
          disabled={loading}
          className="flex-1 rounded-lg border border-ink-100 bg-white px-4 py-3 text-base text-ink-900 outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20 disabled:opacity-60"
          aria-label="Landing page URL"
        />
        <button
          type="submit"
          disabled={loading || !url.trim()}
          className="rounded-lg bg-ink-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-ink-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Auditing…" : "Run audit"}
        </button>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-ink-500">
        <span>Try:</span>
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() => !loading && setUrl(ex)}
            className="rounded-md border border-ink-100 bg-white px-2 py-1 font-mono text-[11px] text-ink-700 transition hover:border-accent hover:text-accent"
          >
            {ex.replace("https://", "")}
          </button>
        ))}
      </div>
    </form>
  );
}
