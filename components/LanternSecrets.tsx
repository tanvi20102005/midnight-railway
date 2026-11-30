"use client";

/**
 * components/LanternSecrets.tsx
 *
 * 1) LanternOverlay — dims the station overall when lights are off,
 *    casting a soft radial-gradient lantern around (x, y).
 * 2) HiddenSecrets — 3 things hidden in the dark that appear inside the light
 *    (or when "Lights on" is active):
 *      - Scratched wall text ("THE LAST TRAIN NEVER LEAVES EMPTY") [clue: wall]
 *      - Torn timetable fragment ("11:47 · NO RETURN · ONLY HOME") [clue: timetable]
 *      - Faint ghost passenger silhouette that turns its head toward the light
 *    All hidden text remains readable to screen readers at all times.
 */

import { useEffect, useRef, useState } from "react";

export interface LanternPos {
  x: number;
  y: number;
}

export function LanternOverlay({
  lightsOn,
  lanternPos,
}: {
  lightsOn: boolean;
  lanternPos: LanternPos;
}) {
  if (lightsOn) return null;

  return (
    <>
      {/* 38% dark tint behind main content so all UI keeps >= 4.5:1 contrast */}
      <div
        className="lantern-tint"
        aria-hidden="true"
        style={{
          background: `radial-gradient(circle var(--lantern-r, 220px) at ${lanternPos.x}px ${lanternPos.y}px, rgba(245, 165, 55, 0.14) 0%, rgba(245, 158, 11, 0.05) 48%, rgba(8, 4, 6, 0.38) 100%)`,
        }}
      />
      {/* Subtle warm amber lantern glow */}
      <div
        className="lantern-glow"
        aria-hidden="true"
        style={{
          background: `radial-gradient(circle var(--lantern-r, 220px) at ${lanternPos.x}px ${lanternPos.y}px, rgba(245, 175, 65, 0.1) 0%, rgba(245, 158, 11, 0.03) 50%, transparent 100%)`,
        }}
      />
    </>
  );
}

interface HiddenSecretsProps {
  lightsOn: boolean;
  lanternPos: LanternPos;
  foundWall: boolean;
  foundTimetable: boolean;
  onDiscoverWall: () => void;
  onDiscoverTimetable: () => void;
}

function isNearLantern(
  el: HTMLElement | null,
  pos: LanternPos
): boolean {
  if (!el) return false;
  const radius =
    typeof window !== "undefined" && window.innerWidth <= 600 ? 160 : 220;
  const rect = el.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = pos.x - cx;
  const dy = pos.y - cy;
  return Math.hypot(dx, dy) <= radius;
}

export function HiddenSecrets({
  lightsOn,
  lanternPos,
  foundWall,
  foundTimetable,
  onDiscoverWall,
  onDiscoverTimetable,
}: HiddenSecretsProps) {
  const wallRef = useRef<HTMLButtonElement>(null);
  const timetableRef = useRef<HTMLButtonElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);

  const [wallLit, setWallLit] = useState(false);
  const [timetableLit, setTimetableLit] = useState(false);
  const [ghostLit, setGhostLit] = useState(false);
  const [headAngle, setHeadAngle] = useState(0);

  useEffect(() => {
    const checkProximity = () => {
      const wLit = lightsOn || isNearLantern(wallRef.current, lanternPos);
      const tLit = lightsOn || isNearLantern(timetableRef.current, lanternPos);
      const gLit = lightsOn || isNearLantern(ghostRef.current, lanternPos);

      setWallLit(wLit);
      setTimetableLit(tLit);
      setGhostLit(gLit);

      if (!lightsOn && wLit && !foundWall) {
        onDiscoverWall();
      }
      if (!lightsOn && tLit && !foundTimetable) {
        onDiscoverTimetable();
      }

      if (ghostRef.current) {
        const rect = ghostRef.current.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height * 0.3;
        const dx = lanternPos.x - cx;
        const dy = lanternPos.y - cy;
        // Subtle head tilt toward the light, clamped to [-28deg, 28deg]
        const rawDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
        const clamped = Math.max(-28, Math.min(28, rawDeg * 0.25));
        setHeadAngle(clamped);
      }
    };

    const id = requestAnimationFrame(checkProximity);
    return () => cancelAnimationFrame(id);
  }, [
    lightsOn,
    lanternPos,
    foundWall,
    foundTimetable,
    onDiscoverWall,
    onDiscoverTimetable,
  ]);

  return (
    <section className="secrets-strip" aria-label="Station shadows and clues">
      {/* 1. Scratched wall text */}
      <button
        ref={wallRef}
        type="button"
        className={`secret-card secret-wall${wallLit ? " is-lit" : ""}${
          foundWall ? " is-found" : ""
        }`}
        onClick={onDiscoverWall}
        aria-label="Scratched wall text: THE LAST TRAIN NEVER LEAVES EMPTY"
      >
        <span className="secret-tag">
          {foundWall ? "Wall Clue ✓" : "Scratched Wall"}
        </span>
        <span className="scratched-text">
          THE LAST TRAIN NEVER LEAVES EMPTY
        </span>
      </button>

      {/* 2. Torn timetable fragment */}
      <button
        ref={timetableRef}
        type="button"
        className={`secret-card secret-timetable${
          timetableLit ? " is-lit" : ""
        }${foundTimetable ? " is-found" : ""}`}
        onClick={onDiscoverTimetable}
        aria-label="Torn timetable fragment: 11:47 — NO RETURN — ONLY HOME"
      >
        <span className="secret-tag">
          {foundTimetable ? "Timetable Clue ✓" : "Torn Timetable"}
        </span>
        <span className="timetable-text">11:47 · NO RETURN · ONLY HOME</span>
      </button>

      {/* 3. Faint ghost passenger silhouette that turns its head toward the light */}
      <div
        ref={ghostRef}
        className={`secret-card secret-ghost${ghostLit ? " is-lit" : ""}`}
      >
        <svg
          width="44"
          height="52"
          viewBox="0 0 60 72"
          aria-hidden="true"
          className="ghost-passenger-svg"
        >
          {/* Coat / torso */}
          <path
            d="M16 68 L20 34 C20 29 40 29 40 34 L44 68 Z"
            fill="rgba(241, 230, 214, 0.22)"
          />
          {/* Head group that turns toward the light */}
          <g
            style={{
              transform: `rotate(${headAngle}deg)`,
              transformOrigin: "30px 22px",
              transition: "transform 0.18s ease-out",
            }}
          >
            <circle cx="30" cy="18" r="9" fill="rgba(241, 230, 214, 0.28)" />
            {/* Faint eyes */}
            <circle cx="27" cy="18" r="1.1" fill="#12090c" />
            <circle cx="33" cy="18" r="1.1" fill="#12090c" />
          </g>
        </svg>
        <span className="sr-only">
          A faint ghost passenger silhouette waiting by the platform, turning its
          head toward your light.
        </span>
      </div>
    </section>
  );
}
