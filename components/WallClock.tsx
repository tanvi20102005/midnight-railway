"use client";

/**
 * components/WallClock.tsx
 *
 * A stopped station wall clock frozen at 11:47, built in SVG.
 * Focusable (tabIndex={0}). On hover, focus, or tap, reveals the clue:
 * "It stopped when the last passenger left."
 */

import { useState } from "react";

interface WallClockProps {
  found?: boolean;
  onDiscover?: () => void;
}

export default function WallClock({ found, onDiscover }: WallClockProps) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [tapped, setTapped] = useState(false);

  const showClue = hovered || focused || tapped;

  const triggerDiscover = () => {
    onDiscover?.();
  };

  // Hand angles for 11:47 (degrees clockwise from 12 o'clock)
  // Minute hand: 47 * 6 = 282 deg
  // Hour hand: (11 + 47/60) * 30 = 353.5 deg
  const hourAngle = 353.5;
  const minuteAngle = 282;

  return (
    <div className="wall-clock-wrap">
      <div
        role="button"
        tabIndex={0}
        aria-label="Stopped station wall clock showing 11:47"
        aria-expanded={showClue}
        aria-describedby="clock-clue"
        className="wall-clock-trigger"
        onMouseEnter={() => {
          setHovered(true);
          triggerDiscover();
        }}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => {
          setFocused(true);
          triggerDiscover();
        }}
        onBlur={() => {
          setFocused(false);
          setTapped(false);
        }}
        onClick={() => {
          setTapped((prev) => !prev);
          triggerDiscover();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setTapped((prev) => !prev);
            triggerDiscover();
          }
        }}
      >
        <svg
          width="76"
          height="76"
          viewBox="0 0 100 100"
          aria-hidden="true"
          className="wall-clock-svg station-flicker"
        >
          {/* Outer bezel */}
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="#0d0608"
            stroke="rgba(241, 230, 214, 0.25)"
            strokeWidth="2.5"
          />
          <circle
            cx="50"
            cy="50"
            r="41"
            fill="none"
            stroke="rgba(241, 230, 214, 0.08)"
            strokeWidth="1"
          />

          {/* 12 hour tick marks */}
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = i * 30;
            const isCardinal = i % 3 === 0;
            return (
              <line
                key={i}
                x1="50"
                y1={isCardinal ? "10" : "12"}
                x2="50"
                y2="16"
                stroke={
                  isCardinal
                    ? "rgba(241, 230, 214, 0.7)"
                    : "rgba(241, 230, 214, 0.32)"
                }
                strokeWidth={isCardinal ? "2" : "1.2"}
                strokeLinecap="round"
                transform={`rotate(${angle} 50 50)`}
              />
            );
          })}

          {/* Hour hand (11:47 -> 353.5 deg) */}
          <line
            x1="50"
            y1="54"
            x2="50"
            y2="26"
            stroke="#f1e6d6"
            strokeWidth="3"
            strokeLinecap="round"
            transform={`rotate(${hourAngle} 50 50)`}
          />

          {/* Minute hand (47 min -> 282 deg) */}
          <line
            x1="50"
            y1="56"
            x2="50"
            y2="17"
            stroke="#f1e6d6"
            strokeWidth="2"
            strokeLinecap="round"
            transform={`rotate(${minuteAngle} 50 50)`}
          />

          {/* Stopped second hand */}
          <line
            x1="50"
            y1="58"
            x2="50"
            y2="18"
            stroke="#ff5c61"
            strokeWidth="1"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Center pin */}
          <circle cx="50" cy="50" r="3" fill="#ff5c61" />
        </svg>
        <span className="wall-clock-time" aria-hidden="true">
          11:47{found ? " · ✓" : ""}
        </span>
      </div>

      <p
        id="clock-clue"
        role="status"
        className={`wall-clock-clue${showClue ? " is-visible" : ""}`}
      >
        {showClue ? "It stopped when the last passenger left." : "\u00A0"}
      </p>
    </div>
  );
}
