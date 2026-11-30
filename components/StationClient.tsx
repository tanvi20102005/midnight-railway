"use client";

/**
 * components/StationClient.tsx
 *
 * Thin "use client" shell that:
 *  1. Reads usePathname() — requires a Client Component
 *  2. Renders the Board with the live pathname
 *  3. Handles the Home button icon (SVG, keeps not-found.tsx server-only)
 *
 * Why a separate component?
 * The docs warn: root app/not-found.js is sent with every page of the app,
 * so heavy Client Component imports on it hurt every page's bundle.
 * We keep not-found.tsx as a Server Component and push only this thin
 * client shell into the bundle.
 */

import { usePathname } from "next/navigation";
import Link from "next/link";
import Board from "./Board";

function HomeIcon() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 7L8 2l6 5" />
      <path d="M4 7v7h3v-4h2v4h3V7" />
    </svg>
  );
}

export default function StationClient() {
  const pathname = usePathname();

  return (
    <>
      {/* ── Typed-path display (above board) ──────────────────── */}
      {pathname && pathname !== "/" && (
        <p
          className="font-mono text-xs text-center"
          style={{
            color: "var(--color-muted)",
            letterSpacing: "0.06em",
          }}
        >
          You tried to reach{" "}
          <code
            style={{
              color: "var(--color-accent)",
              background: "rgba(255,92,97,0.08)",
              padding: "0.1em 0.4em",
              borderRadius: "2px",
              wordBreak: "break-all",
            }}
          >
            {pathname}
          </code>
        </p>
      )}

      {/* ── Home escape button ────────────────────────────────── */}
      <Link href="/" className="btn-home" id="home-btn">
        <HomeIcon />
        Take the last train home
      </Link>

      {/* ── Departure board ───────────────────────────────────── */}
      <Board pathname={pathname ?? "/"} />
    </>
  );
}
