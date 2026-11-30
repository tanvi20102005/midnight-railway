"use client";

/**
 * components/Board.tsx
 *
 * The full departure board with 5 interactive button rows:
 *   Row 1    — visitor's typed path + CANCELLED
 *   Rows 2-4 — URL-aware ghost trains from lib/stories.ts, all CANCELLED
 *   Row 5    — 11:47 | ▒▒▒▒▒▒▒▒ (locked until 3/3 clues, flips to HOME on activate) | BOARDING
 *
 * Alive effect:
 *   - Brief letter scramble when pointer/lantern passes over a row, then settles
 *     (skipped under prefers-reduced-motion).
 */

import { useReducedMotion } from "motion/react";
import { animate as motionAnimate, stagger } from "motion";
import { useEffect, useRef, useState } from "react";
import { SplitFlapRow } from "./SplitFlap";
import { getUrlStory } from "@/lib/stories";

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

const MAX_DEST = 20;
const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

function truncatePath(
  path: string,
  max: number
): { display: string; full: string } {
  const stripped = path.replace(/^\//, "") || "UNKNOWN";
  const display =
    stripped.length > max ? stripped.slice(0, max - 1) + "…" : stripped;
  return { display, full: stripped };
}

function makeScramble(target: string): string {
  return target
    .split("")
    .map((ch) =>
      ch === " "
        ? " "
        : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]
    )
    .join("");
}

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
  const [scrambleText, setScrambleText] = useState<string | null>(null);
  const lastScrambleRef = useRef(0);
  const scrambleTimersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = scrambleTimersRef.current;
    return () => {
      timers.forEach((id) => clearTimeout(id));
    };
  }, []);

  const handlePointerEnter = () => {
    if (!animate || showRevealedHome || (row.isSmudged && !is1147Unlocked)) {
      return;
    }
    const now = Date.now();
    if (now - lastScrambleRef.current < 900) return;
    lastScrambleRef.current = now;

    const base = is1147 ? "▒▒▒▒▒▒▒▒" : row.destination;
    setScrambleText(makeScramble(base));
    const t1 = window.setTimeout(() => {
      setScrambleText(makeScramble(base));
    }, 90);
    const t2 = window.setTimeout(() => {
      setScrambleText(null);
    }, 200);
    scrambleTimersRef.current.push(t1, t2);
  };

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
      onPointerEnter={handlePointerEnter}
    >
      <span className="board-time">{row.time}</span>

      {row.isSmudged && !showRevealedHome ? (
        is1147Unlocked ? (
          <SplitFlapRow
            text={scrambleText ?? "▒▒▒▒▒▒▒▒"}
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
          text={scrambleText ?? row.destination}
          maxChars={MAX_DEST}
          animate={animate}
        />
      )}

      <StatusBadge status={row.status} pulsing={showRevealedHome} />
    </button>
  );
}

interface BoardProps {
  pathname: string;
  is1147Activated: boolean;
  is1147Unlocked: boolean;
  onActivate1147: () => void;
  onLocked1147Click: () => void;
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

  const { display: userDest, full: fullUserDest } = truncatePath(
    pathname,
    MAX_DEST
  );
  const story = getUrlStory(pathname);

  const rows: TrainRow[] = [
    {
      id: "user",
      time: "??:??",
      destination: userDest,
      fullDestination: fullUserDest,
      status: "CANCELLED",
      wrongMessage: story.userWrongMessage,
    },
    ...story.ghostTrains.map((t, i) => ({
      time: t.time,
      destination: t.destination,
      status: "CANCELLED" as TrainStatus,
      wrongMessage: t.wrongMessage,
      id: `ghost-${i}`,
    })),
    {
      id: "1147",
      time: "11:47",
      destination: is1147Activated ? "HOME" : "▒▒▒▒▒▒▒▒",
      status: "BOARDING",
      isSmudged: true,
      is1147: true,
    },
  ];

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
        {story.boardTitle}. {plainText}
      </p>

      <section
        aria-label={story.boardTitle}
        aria-describedby="board-sr-text"
        id="departure-board"
        style={{ width: "100%" }}
      >
        <p className="board-story-title">{story.boardTitle}</p>
        <div className="board-panel station-flicker" ref={boardRef}>
          <div className="board-header" role="row" aria-hidden="true">
            <span>Time</span>
            <span>Destination</span>
            <span style={{ textAlign: "right" }}>Status</span>
          </div>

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
