import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Landing Page Auditor — AI conversion review in 30 seconds",
  description:
    "Paste a URL and get an AI-powered conversion audit: value prop clarity, CTA strength, trust signals, Core Web Vitals, and prioritized recommendations.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
