"use client";

/**
 * components/Board.tsx
 *
 * The full departure board with 5 interactive button rows:
 *   Row 1    — visitor's typed path + CANCELLED
 *   Rows 2-4 — ghost trains, all CANCELLED (each with a varied kind message)
 *   Row 5    — 11:47 | ▒▒▒▒▒▒▒▒ (flips to HOME on activate) | BOARDING
 *
 * Accessibility:
 *   - Every row is a native <button type="button"> (Enter/Space + focus ring)
 *   - aria-label on the board section
 *   - aria-live="polite" plain-text visually-hidden duplicate
 *
 * Responsive:
 *   - Long paths truncated to MAX_DEST chars before display
 *   - Board cells never overflow at 360px (overflow: hidden on .board-dest)
 *
 * Reduced-motion:
 *   - SplitFlapRow passes animate=false -> static text, no flips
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
  fullDestination?: string;
  status: TrainStatus;
  isSmudged?: boolean;
  is1147?: boolean;
  wrongMessage?: string;
  id: string;
}

// ─── Board config ────────────────────────────────────────────────────────────
const MAX_DEST = 20; // fits "PAGE THAT NEVER WAS" (19 chars) without truncation

function truncatePath(path: string, max: number): { display: string; full: string } {
  const stripped = path.replace(/^\//, "") || "UNKNOWN";
  const display = stripped.length > max ? stripped.slice(0, max - 1) + "…" : stripped;
  return { display, full: stripped };
}

const GHOST_TRAINS: Omit<TrainRow, "id">[] = [
  {
    time: "23:14",
    destination: "OLD HOME",
    status: "CANCELLED",
    wrongMessage:
      "That train was cancelled a long time ago. Try another platform.",
  },
  {
    time: "00:03",
    destination: "LOST AND FOUND",
    status: "CANCELLED",
    wrongMessage:
      "Nothing leaves from that platform anymore. Check the board again.",
  },
  {
    time: "02:49",
    destination: "PAGE THAT NEVER WAS",
    status: "CANCELLED",
    wrongMessage:
      "That train never existed, even on paper. Look for one that's still boarding.",
  },
];

// ─── Status badge ─────────────────────────────────────────────────────────────
function StatusBadge({
  status,
  pulsing,
}: {
  status: TrainStatus;
  pulsing?: boolean;
}) {
  const cls =
    status === "CANCELLED"
      ? "board-status status-cancelled"
      : status === "DELAYED"
      ? "board-status status-delayed"
      : `board-status status-boarding${pulsing ? " is-pulsing" : ""}`;
  return <span className={cls}>{status}</span>;
}

// ─── Single board row ────────────────────────────────────────────────────────
function BoardRow({
  row,
  animate,
  is1147Activated,
  is1147Unlocked,
  onActivate1147,
  onLocked1147Click,
  onWrongTrainClick,
}: {
  row: TrainRow;
  animate: boolean;
  is1147Activated: boolean;
  is1147Unlocked: boolean;
  onActivate1147: () => void;
  onLocked1147Click: () => void;
  onWrongTrainClick: (message: string) => void;
}) {
  const is1147 = row.is1147 ?? false;
  const showRevealedHome = is1147 && is1147Activated;

  const ariaLabel = is1147
    ? showRevealedHome
      ? `Train at ${row.time} — HOME — ${row.status}`
      : is1147Unlocked
      ? `Train at ${row.time} — unlocked, destination smudged — ${row.status}`
      : `Train at ${row.time} — locked until all 3 clues are found — ${row.status}`
    : `Train at ${row.time} — ${row.destination} — ${row.status}`;

  const handleClick = () => {
    if (is1147) {
      if (!is1147Unlocked) {
        onLocked1147Click();
      } else if (!is1147Activated) {
        onActivate1147();
      }
    } else if (row.wrongMessage) {
      onWrongTrainClick(row.wrongMessage);
    }
  };

  return (
    <button
      type="button"
      className={`board-row ${is1147 ? "interactive" : "wrong-row"}${
        is1147 && is1147Unlocked ? " is-unlocked" : ""
      }`}
      aria-label={ariaLabel}
      id={`row-${row.id}`}
      onClick={handleClick}
    >
      {/* Time */}
      <span className="board-time">{row.time}</span>

      {/* Destination — smudged, unlocked flap, revealed HOME flip, or SplitFlap */}
      {row.isSmudged && !showRevealedHome ? (
        is1147Unlocked ? (
          <SplitFlapRow
            text="▒▒▒▒▒▒▒▒"
            initialText="LOCKED  "
            maxChars={MAX_DEST}
            animate={animate}
          />
        ) : (
          <span className="board-dest" aria-hidden="true">
            <span className="smudge">▒▒▒▒▒▒▒▒</span>
          </span>
        )
      ) : showRevealedHome ? (
        <SplitFlapRow
          text="HOME"
          initialText="▒▒▒▒▒▒▒▒"
          maxChars={MAX_DEST}
          animate={animate}
        />
      ) : (
        <SplitFlapRow
          text={row.destination}
          maxChars={MAX_DEST}
          animate={animate}
        />
      )}

      {/* Status */}
      <StatusBadge status={row.status} pulsing={showRevealedHome} />
    </button>
  );
}

// ─── Main Board ───────────────────────────────────────────────────────────────
interface BoardProps {
  /** The visitor's typed pathname (from usePathname) */
  pathname: string;
  /** Whether the 11:47 train has been activated */
  is1147Activated: boolean;
  /** Whether all 3 clues have been found */
  is1147Unlocked: boolean;
  /** Called when the 11:47 row is activated */
  onActivate1147: () => void;
  /** Called when 11:47 is clicked before 3/3 clues are found */
  onLocked1147Click: () => void;
  /** Called when any cancelled/ghost train row is clicked */
  onWrongTrainClick: (message: string) => void;
}

export default function Board({
  pathname,
  is1147Activated,
  is1147Unlocked,
  onActivate1147,
  onLocked1147Click,
  onWrongTrainClick,
}: BoardProps) {
  const prefersReduced = useReducedMotion();
  const shouldAnimate = !prefersReduced;

  // Build row list
  const { display: userDest, full: fullUserDest } = truncatePath(pathname, MAX_DEST);

  const rows: TrainRow[] = [
    {
      id: "user",
      time: "??:??",
      destination: userDest,
      fullDestination: fullUserDest,
      status: "CANCELLED",
      wrongMessage:
        "That route isn't on any map. Maybe the 11:47 is still running.",
    },
    ...GHOST_TRAINS.map((t, i) => ({ ...t, id: `ghost-${i}` })),
    {
      id: "1147",
      time: "11:47",
      destination: is1147Activated ? "HOME" : "▒▒▒▒▒▒▒▒",
      status: "BOARDING",
      isSmudged: true,
      is1147: true,
    },
  ];

  // ── Motion entrance: rows slide + fade in with stagger ───────────────────
  const boardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReduced) return;
    if (!boardRef.current) return;

    const rowEls = boardRef.current.querySelectorAll(".board-row");
    if (!rowEls.length) return;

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
      r.isSmudged && !is1147Activated
        ? `${r.time} — Unknown destination — ${r.status}`
        : `${r.time} — ${r.fullDestination ?? r.destination} — ${r.status}`
    )
    .join(". ");

  return (
    <>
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
        style={{ width: "100%" }}
      >
        <div className="board-panel station-flicker" ref={boardRef}>
          {/* Column headers */}
          <div className="board-header" role="row" aria-hidden="true">
            <span>Time</span>
            <span>Destination</span>
            <span style={{ textAlign: "right" }}>Status</span>
          </div>

          {/* Train rows */}
          {rows.map((row) => (
            <BoardRow
              key={row.id}
              row={row}
              animate={shouldAnimate}
              is1147Activated={is1147Activated}
              is1147Unlocked={is1147Unlocked}
              onActivate1147={onActivate1147}
              onLocked1147Click={onLocked1147Click}
              onWrongTrainClick={onWrongTrainClick}
            />
          ))}
        </div>
      </section>
    </>
  );
}
