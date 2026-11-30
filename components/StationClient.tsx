"use client";

/**
 * components/StationClient.tsx
 *
 * Client shell for the Midnight Railway 404 station:
 *  - Typed-path display and always-visible Home button
 *  - Sound toggle, Lights on/off toggle, and "Show me the way" helper
 *  - Lantern mode (cursor / touch drag / arrow keys) + 3 hidden secrets
 *  - Clue System (0/3 -> 3/3 unlocks 11:47 row with flap animation)
 *  - Ghost train silhouette crossing behind the board every ~30s
 *  - Stopped wall clock, interactive departure board, rotating announcements
 *  - Train-arrival light sweep (Motion) -> Ending screen + Personal Ticket PNG
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "motion/react";
import Board from "./Board";
import WallClock from "./WallClock";
import Announcement from "./Announcement";
import GhostTrain from "./GhostTrain";
import PersonalTicket from "./PersonalTicket";
import {
  HiddenSecrets,
  LanternOverlay,
  type LanternPos,
} from "./LanternSecrets";
import { stationSound } from "@/lib/stationSound";
import { getUrlStory } from "@/lib/stories";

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
  const pathname = usePathname() ?? "/";
  return <StationView key={pathname} pathname={pathname} />;
}

function StationView({ pathname }: { pathname: string }) {
  const prefersReduced = useReducedMotion();
  const story = getUrlStory(pathname);

  const [stage, setStage] = useState<PuzzleStage>("board");
  const [boardMessage, setBoardMessage] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);

  // Lights start ON under prefers-reduced-motion, OFF otherwise
  const [lightsPref, setLightsPref] = useState<boolean | null>(null);
  const lightsOn = lightsPref ?? Boolean(prefersReduced);

  // Clue system: 3 clues (clock, timetable, wall)
  const [clues, setClues] = useState({
    clock: false,
    timetable: false,
    wall: false,
  });
  const cluesCount =
    Number(clues.clock) + Number(clues.timetable) + Number(clues.wall);
  const is1147Unlocked = cluesCount === 3;

  // Lantern coordinates (smoothed via rAF) & hint visibility
  const [lanternPos, setLanternPos] = useState<LanternPos>({ x: 320, y: 260 });
  const [showLanternHint, setShowLanternHint] = useState(true);
  const [isIdle, setIsIdle] = useState(false);
  const [idleFlicker, setIdleFlicker] = useState(false);
  const targetPosRef = useRef<LanternPos>({ x: 320, y: 260 });
  const currentPosRef = useRef<LanternPos>({ x: 320, y: 260 });
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => clearTimeout(id));
      stationSound.dispose();
    };
  }, []);

  // Pointer, touch (offset above finger), and arrow-key lantern movement + hint auto-fade
  useEffect(() => {
    if (lightsOn || stage === "ended") return;

    const initX = Math.round(window.innerWidth / 2);
    const initY = Math.round(window.innerHeight / 2);
    targetPosRef.current = { x: initX, y: initY };
    currentPosRef.current = { x: initX, y: initY };

    const hintTimer = window.setTimeout(() => {
      setShowLanternHint(false);
    }, 5000);

    const dismissHint = () => {
      setShowLanternHint((prev) => (prev ? false : prev));
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return; // handled by touch listeners with upward offset
      targetPosRef.current = { x: e.clientX, y: e.clientY };
      dismissHint();
    };

    const handleTouch = (e: TouchEvent) => {
      if (e.touches[0]) {
        // Offset light 64px above the finger so it isn't hidden under the thumb
        targetPosRef.current = {
          x: e.touches[0].clientX,
          y: Math.max(0, e.touches[0].clientY - 64),
        };
        dismissHint();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const step = 42;
      const cur = targetPosRef.current;
      let next: LanternPos | null = null;

      if (e.key === "ArrowUp") {
        next = { x: cur.x, y: Math.max(0, cur.y - step) };
      } else if (e.key === "ArrowDown") {
        next = { x: cur.x, y: Math.min(window.innerHeight, cur.y + step) };
      } else if (e.key === "ArrowLeft") {
        next = { x: Math.max(0, cur.x - step), y: cur.y };
      } else if (e.key === "ArrowRight") {
        next = { x: Math.min(window.innerWidth, cur.x + step), y: cur.y };
      }

      if (next) {
        e.preventDefault();
        targetPosRef.current = next;
        dismissHint();
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("touchstart", handleTouch, { passive: true });
    window.addEventListener("touchmove", handleTouch, { passive: true });
    window.addEventListener("keydown", handleKeyDown);

    let rafId = 0;
    const tick = () => {
      const cur = currentPosRef.current;
      const tgt = targetPosRef.current;
      const ease = prefersReduced ? 1 : 0.14;
      const nx = cur.x + (tgt.x - cur.x) * ease;
      const ny = cur.y + (tgt.y - cur.y) * ease;

      if (Math.abs(nx - cur.x) > 0.35 || Math.abs(ny - cur.y) > 0.35) {
        currentPosRef.current = { x: nx, y: ny };
        setLanternPos({ x: nx, y: ny });
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      clearTimeout(hintTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("touchstart", handleTouch);
      window.removeEventListener("touchmove", handleTouch);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightsOn, prefersReduced, stage]);

  // 20-second idle check: flicker lights once and show "Are you still there?"
  useEffect(() => {
    if (stage === "ended") return;

    let idleTimer = 0;
    let flickerTimer = 0;

    const armIdle = () => {
      clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        setIsIdle(true);
        if (!prefersReduced) {
          setIdleFlicker(true);
          flickerTimer = window.setTimeout(() => {
            setIdleFlicker(false);
          }, 700);
        }
      }, 20000);
    };

    const onActivity = () => {
      setIsIdle((prev) => (prev ? false : prev));
      armIdle();
    };

    armIdle();
    window.addEventListener("pointermove", onActivity, { passive: true });
    window.addEventListener("touchstart", onActivity, { passive: true });
    window.addEventListener("keydown", onActivity);
    window.addEventListener("click", onActivity);

    return () => {
      clearTimeout(idleTimer);
      clearTimeout(flickerTimer);
      window.removeEventListener("pointermove", onActivity);
      window.removeEventListener("touchstart", onActivity);
      window.removeEventListener("keydown", onActivity);
      window.removeEventListener("click", onActivity);
    };
  }, [prefersReduced, stage]);

  const discoverClue = useCallback((key: "clock" | "timetable" | "wall") => {
    setClues((prev) => {
      if (prev[key]) return prev;
      return { ...prev, [key]: true };
    });
  }, []);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    stationSound.setEnabled(next);
  };

  const handleToggleLights = () => {
    setLightsPref(!lightsOn);
  };

  const handleShowTheWay = () => {
    setLightsPref(true);
    setClues({ clock: true, timetable: true, wall: true });
    setBoardMessage(
      "All 3 clues revealed. The 11:47 train is unlocked and ready to board."
    );
    stationSound.playFlap(Boolean(prefersReduced));
  };

  const handleAnnouncementRotate = useCallback(() => {
    stationSound.playChime();
  }, []);

  const handleLocked1147Click = () => {
    setBoardMessage(
      `The 11:47 doors are still locked (${cluesCount}/3 clues). Shine your light on the clock, torn timetable, and wall — or press "Show me the way".`
    );
  };

  const handleActivate1147 = () => {
    if (stage !== "board" || !is1147Unlocked) return;
    setBoardMessage(null);
    stationSound.playFlap(Boolean(prefersReduced));

    if (prefersReduced) {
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
    setBoardMessage(message);
  };

  return (
    <div className={`station-shell${idleFlicker ? " is-idle-flicker" : ""}`}>
      <Atmosphere />

      {stage !== "ended" && <GhostTrain pathname={pathname ?? "/"} />}

      {stage !== "ended" && (
        <LanternOverlay lightsOn={lightsOn} lanternPos={lanternPos} />
      )}

      {/* ── Typed-path display & story ghost line (above board) ─ */}
      {pathname && pathname !== "/" && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "0.4rem",
          }}
        >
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
          <p className="story-ghost-line">{story.userWrongMessage}</p>
        </div>
      )}

      {/* ── Always-visible Home button + Sound & Lantern controls ─ */}
      <div className="station-controls">
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="btn-home" id="home-btn">
          <HomeIcon />
          Take the last train home
        </a>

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

        {stage !== "ended" && (
          <>
            <button
              type="button"
              className="btn-sound"
              id="lights-toggle-btn"
              aria-label={
                lightsOn
                  ? "Turn station lights off for lantern mode"
                  : "Turn station lights on"
              }
              aria-pressed={lightsOn}
              onClick={handleToggleLights}
            >
              {lightsOn ? "Lights: On" : "Lights on"}
            </button>

            {!is1147Unlocked && (
              <button
                type="button"
                className="btn-sound"
                id="show-way-btn"
                onClick={handleShowTheWay}
              >
                Show me the way
              </button>
            )}
          </>
        )}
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
        /* ── Ending screen + Personal Ticket ─────────────────── */
        <section
          className="ending-screen"
          aria-live="polite"
          aria-label="Train arrived"
        >
          <p className="ending-eyebrow">Platform 11:47 · Arrived</p>
          <h2 className="ending-title">Last train home. Safe travels.</h2>
          <PersonalTicket pathname={pathname ?? "/"} />
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className="btn-home-large" id="ending-home-btn">
            <HomeIcon />
            Take me home
          </a>
        </section>
      ) : (
        /* ── Station clock, clues, secrets, board, announcements ─ */
        <>
          {isIdle && (
            <p className="idle-prompt" role="status" aria-live="polite">
              Are you still there?
            </p>
          )}

          {!lightsOn && !isIdle && (
            <p
              className={`lantern-hint${showLanternHint ? " is-visible" : ""}`}
              aria-hidden={!showLanternHint}
            >
              Move your light to look around
            </p>
          )}

          <div className="clue-status-bar" role="status" aria-live="polite">
            <span className={`clue-pill${is1147Unlocked ? " is-complete" : ""}`}>
              Clues {cluesCount}/3
              {is1147Unlocked ? " · 11:47 Unlocked" : " · Locked"}
            </span>
          </div>

          <WallClock
            found={clues.clock}
            onDiscover={() => discoverClue("clock")}
          />

          <HiddenSecrets
            lightsOn={lightsOn}
            lanternPos={lanternPos}
            foundWall={clues.wall}
            foundTimetable={clues.timetable}
            onDiscoverWall={() => discoverClue("wall")}
            onDiscoverTimetable={() => discoverClue("timetable")}
          />

          <Board
            pathname={pathname ?? "/"}
            is1147Activated={stage === "flipping" || stage === "arriving"}
            is1147Unlocked={is1147Unlocked}
            onActivate1147={handleActivate1147}
            onLocked1147Click={handleLocked1147Click}
            onWrongTrainClick={handleWrongTrainClick}
          />

          {/* Kind message for wrong/locked train clicks */}
          <p
            className="wrong-train-feedback"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {boardMessage ?? "\u00A0"}
          </p>

          {/* Rotating station announcements */}
          <Announcement
            onRotate={handleAnnouncementRotate}
            soundEnabled={soundEnabled}
          />
        </>
      )}
    </div>
  );
}
