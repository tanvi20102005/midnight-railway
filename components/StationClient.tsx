"use client";

/**
 * components/StationClient.tsx
 *
 * Client shell for the Midnight Railway 404 station:
 *  - Typed-path display and always-visible Home button
 *  - Stopped wall clock showing 11:47 + clue
 *  - Interactive departure board (wrong-click feedback + 11:47 puzzle)
 *  - Rotating station announcements under the board
 *  - Train-arrival light sweep (Motion) -> Ending screen
 *  - Full prefers-reduced-motion support
 */

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import Board from "./Board";
import WallClock from "./WallClock";
import Announcement from "./Announcement";

type PuzzleStage = "board" | "flipping" | "arriving" | "ended";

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
  const prefersReduced = useReducedMotion();

  const [stage, setStage] = useState<PuzzleStage>("board");
  const [wrongMessage, setWrongMessage] = useState<string | null>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => clearTimeout(id));
    };
  }, []);

  const handleActivate1147 = () => {
    if (stage !== "board") return;
    setWrongMessage(null);

    if (prefersReduced) {
      // Skip animations and show ending screen directly
      setStage("ended");
      return;
    }

    setStage("flipping");

    const arriveTimer = window.setTimeout(() => {
      setStage("arriving");
    }, 950);

    const endTimer = window.setTimeout(() => {
      setStage("ended");
    }, 1900);

    timersRef.current.push(arriveTimer, endTimer);
  };

  const handleWrongTrainClick = (message: string) => {
    if (stage !== "board") return;
    setWrongMessage(message);
  };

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

      {/* ── Always-visible Home escape button ─────────────────── */}
      <Link href="/" className="btn-home" id="home-btn">
        <HomeIcon />
        Take the last train home
      </Link>

      {/* ── Train-arrival light sweep (Motion) ────────────────── */}
      {stage === "arriving" && !prefersReduced && (
        <div className="train-arrival-overlay" aria-hidden="true">
          <motion.div
            className="train-headlight-sweep"
            initial={{ x: "-100vw", opacity: 0.2 }}
            animate={{ x: "120vw", opacity: [0.2, 1, 0.9, 0] }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      )}

      {stage === "ended" ? (
        /* ── Ending screen ───────────────────────────────────── */
        <section
          className="ending-screen"
          aria-live="polite"
          aria-label="Train arrived"
        >
          <p className="ending-eyebrow">Platform 11:47 · Arrived</p>
          <h2 className="ending-title">Last train home. Safe travels.</h2>
          <Link href="/" className="btn-home-large" id="ending-home-btn">
            <HomeIcon />
            Go Home
          </Link>
        </section>
      ) : (
        /* ── Station clock, board, wrong-click feedback, announcements ─ */
        <>
          <WallClock />

          <Board
            pathname={pathname ?? "/"}
            is1147Activated={stage === "flipping" || stage === "arriving"}
            onActivate1147={handleActivate1147}
            onWrongTrainClick={handleWrongTrainClick}
          />

          {/* Kind message for wrong/ghost train clicks */}
          <p
            className="wrong-train-feedback"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {wrongMessage ?? "\u00A0"}
          </p>

          {/* Rotating station announcements */}
          <Announcement />
        </>
      )}
    </>
  );
}
