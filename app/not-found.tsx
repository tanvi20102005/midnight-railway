"use client";

/**
 * not-found.tsx
 *
 * Step 1 — Skeleton + escape link.
 *
 * This file is the Next.js App Router 404 boundary.
 * It renders for ANY path that doesn't match a route.
 * We use usePathname() to read the typed URL and show it on
 * the departure board (added in Step 3).
 *
 * Hard rules satisfied here:
 *  ✓ True HTTP 404 (Next.js App Router handles this automatically)
 *  ✓ Visible Home button (always above the fold, works without JS)
 *  ✓ Plain explanatory sentence at the top
 *  ✓ No [...slug] catch-all route needed
 */

import { usePathname } from "next/navigation";
import Link from "next/link";

// ─── Icon: simple Home arrow SVG ─────────────────────────────
function HomeIcon() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 7L8 2l6 5" />
      <path d="M4 7v7h3v-4h2v4h3V7" />
    </svg>
  );
}

// ─── Main 404 Page ───────────────────────────────────────────
export default function NotFound() {
  // usePathname() gives us the URL the visitor actually typed.
  // We'll pass this to the departure board in Step 3.
  const pathname = usePathname();

  return (
    <main className="station-page" id="main-content">
      {/* ── Skip Link (screen readers / keyboard users) ──── */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#ff5c61] focus:text-[#12090c] focus:font-bold focus:rounded"
      >
        Skip to content
      </a>

      {/* ── Station content wrapper ───────────────────────── */}
      <div
        className="station-light relative z-20 flex flex-col items-center w-full max-w-3xl mx-auto px-4 pt-14 pb-16 gap-10"
        style={{ minHeight: "100dvh" }}
      >

        {/* ── 1. Explanatory sentence — always visible ────── */}
        {/*    Plain text, working even if puzzle is skipped  */}
        <header className="flex flex-col items-center gap-4 text-center">
          <p
            className="font-mono text-xs tracking-[0.2em] uppercase"
            style={{ color: "var(--muted)" }}
          >
            Departure Status · Platform 404
          </p>

          <h1
            className="font-board font-bold uppercase tracking-widest"
            style={{
              fontSize: "clamp(1.6rem, 5vw, 2.8rem)",
              color: "var(--text)",
            }}
          >
            Train Not Found
          </h1>

          {/* Plain, accessible explanation */}
          <p
            className="font-mono text-sm leading-relaxed max-w-[52ch] text-center"
            style={{ color: "var(--muted)", lineHeight: 1.7 }}
          >
            The page you were looking for isn&apos;t on this line.
            <br />
            Nothing is wrong with you. The station just lost it.
          </p>

          {/* Show the typed path so the visitor knows we saw their URL */}
          {pathname && pathname !== "/" && (
            <code
              className="font-mono text-xs px-3 py-1 rounded"
              style={{
                background: "rgba(255,92,97,0.1)",
                color: "var(--accent)",
                border: "1px solid rgba(255,92,97,0.2)",
                wordBreak: "break-all",
              }}
              aria-label={`Requested path: ${pathname}`}
            >
              {pathname}
            </code>
          )}

          {/* ── Home button — always visible, above puzzle ── */}
          <Link
            href="/"
            className="escape-link"
            id="home-btn"
            aria-label="Return to home page"
          >
            <HomeIcon />
            Take the last train home
          </Link>
        </header>

        {/* ── Placeholder zones for Steps 2–6 ─────────────── */}
        {/*    These will be replaced component by component   */}

        {/* Step 3: Departure board goes here */}
        <section
          aria-label="Departure board"
          className="w-full"
          id="departure-board"
        >
          {/* DepartureBoard component added in Step 3 */}
          <div
            className="board-panel w-full py-6 flex items-center justify-center"
            style={{ minHeight: "180px" }}
          >
            <p
              className="font-mono text-xs"
              style={{ color: "var(--muted)", letterSpacing: "0.1em" }}
            >
              [ Departure board loading… ]
            </p>
          </div>
        </section>

        {/* Step 4: Clock + announcement goes here */}
        <section
          aria-label="Station clock"
          id="station-clock"
          className="flex flex-col items-center gap-4"
        >
          {/* StationClock + announcement added in Step 4 */}
          <div
            className="font-mono text-xs"
            style={{ color: "var(--muted)", letterSpacing: "0.1em" }}
          >
            [ Clock · 11:47 ]
          </div>
        </section>

        {/* ── Persistent announcement (accessible always) ── */}
        <p
          className="announcement"
          role="status"
          aria-live="polite"
        >
          Passengers who are lost may still be found. Please mind the gap
          between where you are and where you meant to go.
        </p>

        {/* ── Footer ──────────────────────────────────────── */}
        <footer
          className="font-mono text-xs text-center mt-auto"
          style={{ color: "var(--muted)", opacity: 0.5 }}
        >
          Platform 404 · All services cancelled · Except the 11:47
        </footer>
      </div>
    </main>
  );
}
