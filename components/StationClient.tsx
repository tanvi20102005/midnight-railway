"use client";

/**
 * components/StationClient.tsx
 *
 * Client shell for the Midnight Railway 404 station:
 *  - Typed-path display and always-visible Home button + Sound toggle
 *  - Stopped wall clock showing 11:47 + clue
 *  - Interactive departure board (wrong-click feedback + 11:47 puzzle)
 *  - Rotating station announcements under the board
 *  - Train-arrival light sweep (Motion) -> Ending screen
 *  - Howler sound (off by default, no autoplay, reduced-motion aware)
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "motion/react";
import Board from "./Board";
import WallClock from "./WallClock";
import Announcement from "./Announcement";
import { stationSound } from "@/lib/stationSound";

const Atmosphere = dynamic(() => import("./Atmosphere"), { ssr: false });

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

function SoundIcon({ enabled }: { enabled: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2.5 6v4h3l4 3V3l-4 3h-3z" />
      {enabled ? (
        <>
          <path d="M11.5 5.5a3.5 3.5 0 0 1 0 5" />
          <path d="M13.5 3.8a6 6 0 0 1 0 8.4" />
        </>
      ) : (
        <path d="M11.5 5.5l3 5m0-5l-3 5" />
      )}
    </svg>
  );
}

export default function StationClient() {
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();

  const [stage, setStage] = useState<PuzzleStage>("board");
  const [wrongMessage, setWrongMessage] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => clearTimeout(id));
      stationSound.dispose();
    };
  }, []);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    stationSound.setEnabled(next);
  };

  const handleAnnouncementRotate = useCallback(() => {
    stationSound.playChime();
  }, []);

  const handleActivate1147 = () => {
    if (stage !== "board") return;
    setWrongMessage(null);
    stationSound.playFlap(Boolean(prefersReduced));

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
      <Atmosphere />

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

      {/* ── Always-visible Home escape button + Sound toggle ──── */}
      <div className="station-controls">
        <Link href="/" className="btn-home" id="home-btn">
          <HomeIcon />
          Take the last train home
        </Link>

        <button
          type="button"
          className="btn-sound"
          id="sound-toggle-btn"
          aria-label={
            soundEnabled ? "Mute station sound" : "Enable station sound"
          }
          aria-pressed={soundEnabled}
          onClick={handleToggleSound}
        >
          <SoundIcon enabled={soundEnabled} />
          {soundEnabled ? "Sound: On" : "Sound: Off"}
        </button>
      </div>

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
            Take me home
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
          <Announcement onRotate={handleAnnouncementRotate} />
        </>
      )}
    </>
  );
}
