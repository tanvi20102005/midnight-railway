/**
 * app/not-found.tsx — Server Component (intentionally no "use client")
 *
 * This file is the Next.js App Router 404 boundary.
 * It handles ALL unmatched URLs for the whole application —
 * no catch-all route or redirect needed.
 *
 * Hard rules satisfied:
 *  ✓ True HTTP 404 (App Router sets this automatically)
 *  ✓ Plain top sentence always visible — works without JS
 *  ✓ Visible Home button (also in StationClient for JS users)
 *  ✓ No [...slug] catch-all route
 *  ✓ No redirects
 *
 * Architecture note:
 *  usePathname() needs a Client Component. We isolate that into
 *  <StationClient> so this root file stays server-only and doesn't
 *  bloat every page's client bundle (see AGENTS.md warning).
 */

import type { Metadata } from "next";
import { Suspense } from "react";
import StationClient from "@/components/StationClient";
import StoryEyebrow from "@/components/StoryEyebrow";

export const metadata: Metadata = {
  title: "404 — The Midnight Railway",
  description:
    "The page you were looking for isn't on this line. " +
    "Nothing is wrong with you. The station just lost it.",
  openGraph: {
    title: "404 — The Midnight Railway",
    description:
      "The page you were looking for isn't on this line. " +
      "Nothing is wrong with you. The station just lost it.",
    type: "website",
  },
};

export default function NotFound() {
  return (
    <main
      id="main-content"
      style={{
        position: "relative",
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "3.5rem 1rem 4rem",
        gap: "2rem",
        zIndex: 10,
      }}
    >
      {/* ── Skip link (keyboard / screen reader) ──────────────────── */}
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      {/* ── Station header — always visible, no JS required ───────── */}
      <header
        className="station-flicker"
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "0.75rem",
          textAlign: "center",
          maxWidth: "60ch",
          width: "100%",
        }}
      >
        {/* Platform / story label */}
        <Suspense
          fallback={
            <p
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.7rem",
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                color: "var(--color-muted)",
              }}
            >
              Departure Status · Platform 404
            </p>
          }
        >
          <StoryEyebrow />
        </Suspense>

        {/* Page heading — single h1 per page (SEO rule) */}
        <h1
          style={{
            fontFamily: "var(--font-board)",
            fontSize: "clamp(1.8rem, 5vw, 3rem)",
            fontWeight: 700,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: "var(--color-text)",
          }}
        >
          Train Not Found
        </h1>

        {/*
          HARD RULE: "plain sentence at the top explaining the page
          doesn't exist, working even if the puzzle is skipped."
          This is a plain <p> — no JS, no animation, always readable.
        */}
        <p
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "0.9rem",
            lineHeight: 1.75,
            color: "var(--color-muted)",
          }}
        >
          The page you were looking for isn&apos;t on this line.
          <br />
          Nothing is wrong with you. The station just lost it.
        </p>

        {/*
          Fallback Home button — visible even if JS fails to load.
          StationClient also renders one; this is the no-JS safety net.
        */}
        <noscript>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className="btn-home">
            ← Take the last train home
          </a>
        </noscript>
      </header>

      {/*
        Client shell — reads usePathname(), renders typed-path display,
        Home button, and the full departure board.
        Wrapped in Suspense as required when using usePathname in
        a Server Component tree (Next.js 13+ best practice).
      */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "1.5rem",
          width: "100%",
          maxWidth: "52rem",
        }}
      >
        <Suspense
          fallback={
            /* Shown during SSR hydration — static home link */
            /* eslint-disable-next-line @next/next/no-html-link-for-pages */
            <a href="/" className="btn-home">
              ← Take the last train home
            </a>
          }
        >
          <StationClient />
        </Suspense>
      </div>

      {/* ── No-JS fallback announcement ───────────────────────────── */}
      <noscript>
        <p
          className="announcement"
          role="status"
          aria-live="polite"
          style={{ marginTop: "auto" }}
        >
          Passengers who are lost may still be found. Please mind the gap
          between where you are and where you meant to go.
        </p>
      </noscript>

      {/* ── Footer ────────────────────────────────────────────────── */}
      <footer
        style={{
          fontFamily: "var(--font-mono)",
          fontSize: "0.7rem",
          color: "var(--color-muted)",
          letterSpacing: "0.08em",
          textAlign: "center",
        }}
      >
        Platform 404 · All services cancelled · Except the 11:47
      </footer>
    </main>
  );
}
