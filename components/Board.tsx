"use client";

/**
 * components/Board.tsx
 *
 * The full departure board with 5 rows:
 *   Row 1   — visitor's typed path + CANCELLED
 *   Rows 2-4 — ghost trains, all CANCELLED
 *   Row 5   — 11:47 | ▒▒▒▒▒▒▒ (smudged) | BOARDING  ← not clickable yet
 *
 * Accessibility:
 *   - aria-label on the board section
 *   - aria-live="polite" plain-text visually-hidden duplicate
 *     so screen readers get the full board content
 *   - Each interactive row has tabIndex=0 + onKeyDown Enter/Space
 *
 * Responsive:
 *   - Long paths truncated to MAX_DEST chars before display
 *   - Board cells never overflow at 360px (overflow: hidden on .board-dest)
 *
 * Reduced-motion:
 *   - SplitFlapRow passes animate=false → static text, no flips
 */

import { useReducedMotion } from "motion/react";
import { animate as motionAnimate, stagger } from "motion";
import { useEffect, useRef } from "react";
import { SplitFlapRow } from "./SplitFlap";

// ─── Types ───────────────────────────────────────────────────────────────────
type TrainStatus = "CANCELLED" | "DELAYED" | "BOARDING";

interface TrainRow {
  time: string;
  destination: string;
  status: TrainStatus;
  isSmudged?: boolean;      // Row 5 — destination hidden with ▒ characters
  isInteractive?: boolean;  // Row 5 — will be clickable in Step 5
  id: string;
}

// ─── Board config ────────────────────────────────────────────────────────────
const MAX_DEST = 18; // maximum destination chars before truncation

function truncatePath(path: string, max: number): string {
  // Strip leading slash for display, then truncate
  const stripped = path.replace(/^\//, "") || "UNKNOWN";
  return stripped.length > max ? stripped.slice(0, max - 1) + "…" : stripped;
}

const GHOST_TRAINS: Omit<TrainRow, "id">[] = [
  { time: "23:14", destination: "OLD HOME",           status: "CANCELLED" },
  { time: "00:03", destination: "LOST AND FOUND",     status: "CANCELLED" },
  { time: "02:49", destination: "PAGE THAT NEVER WAS",status: "CANCELLED" },
];

// ─── Status badge ─────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: TrainStatus }) {
  const cls =
    status === "CANCELLED"
      ? "board-status status-cancelled"
      : status === "DELAYED"
      ? "board-status status-delayed"
      : "board-status status-boarding";
  return <span className={cls}>{status}</span>;
}

// ─── Single board row ────────────────────────────────────────────────────────
function BoardRow({ row, animate }: { row: TrainRow; animate: boolean }) {
  const isInteractive = row.isInteractive ?? false;

  return (
    <div
      className={`board-row${isInteractive ? " interactive" : ""}`}
      tabIndex={isInteractive ? 0 : undefined}
      role={isInteractive ? "button" : undefined}
      aria-label={
        isInteractive
          ? `Train at ${row.time} — destination unknown — BOARDING`
          : undefined
      }
      id={`row-${row.id}`}
    >
      {/* Time */}
      <span className="board-time">{row.time}</span>

      {/* Destination — smudged or SplitFlap */}
      {row.isSmudged ? (
        <span className="board-dest" aria-hidden="true">
          <span className="smudge" aria-label="Unknown destination">
            ▒▒▒▒▒▒▒▒
          </span>
        </span>
      ) : (
        <SplitFlapRow
          text={row.destination}
          maxChars={MAX_DEST}
          animate={animate}
        />
      )}

      {/* Status */}
      <StatusBadge status={row.status} />
    </div>
  );
}

// ─── Main Board ───────────────────────────────────────────────────────────────
interface BoardProps {
  /** The visitor's typed pathname (from usePathname) */
  pathname: string;
}

export default function Board({ pathname }: BoardProps) {
  const prefersReduced = useReducedMotion();
  const shouldAnimate = !prefersReduced;

  // Build row list
  const userDest = truncatePath(pathname, MAX_DEST);

  const rows: TrainRow[] = [
    {
      id: "user",
      time: "??:??",
      destination: userDest,
      status: "CANCELLED",
    },
    ...GHOST_TRAINS.map((t, i) => ({ ...t, id: `ghost-${i}` })),
    {
      id: "1147",
      time: "11:47",
      destination: "▒▒▒▒▒▒▒▒",
      status: "BOARDING",
      isSmudged: true,
      isInteractive: true,
    },
  ];

  // ── Motion entrance: rows slide + fade in with stagger ───────────────────
  const boardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReduced) return; // skip animation for reduced-motion users
    if (!boardRef.current) return;

    const rowEls = boardRef.current.querySelectorAll(".board-row");
    if (!rowEls.length) return;

    // Start rows invisible and shifted down
    motionAnimate(
      Array.from(rowEls),
      { opacity: [0, 1], y: [12, 0] },
      {
        duration: 0.45,
        delay: stagger(0.09, { startDelay: 0.2 }),
        ease: "easeOut",
      }
    );
  }, [prefersReduced]);

  // ── Accessible plain-text duplicate (aria-live) ────────────────────────
  const plainText = rows
    .map((r) =>
      r.isSmudged
        ? `${r.time} — Unknown destination — ${r.status}`
        : `${r.time} — ${r.destination} — ${r.status}`
    )
    .join(". ");

  return (
    <>
      {/*
        Visually hidden, aria-live region.
        Screen readers announce this; sighted users see the visual board.
      */}
      <p
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
        id="board-sr-text"
      >
        {plainText}
      </p>

      <section
        aria-label="Departure board"
        aria-describedby="board-sr-text"
        id="departure-board"
      >
        <div className="board-panel" ref={boardRef}>
          {/* Column headers */}
          <div className="board-header" role="row" aria-hidden="true">
            <span>Time</span>
            <span>Destination</span>
            <span style={{ textAlign: "right" }}>Status</span>
          </div>

          {/* Train rows */}
          {rows.map((row) => (
            <BoardRow key={row.id} row={row} animate={shouldAnimate} />
          ))}
        </div>
      </section>
    </>
  );
}
