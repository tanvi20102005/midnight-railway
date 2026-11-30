"use client";

/**
 * components/GhostTrain.tsx
 *
 * Every ~30 seconds (plus an initial pass ~5s after mount), a GPU-friendly
 * SVG/CSS silhouette train crosses behind the board.
 * Lit windows each show a different missing URL, including the visitor's typed path.
 * Plays a faint rumble only if sound is enabled. Skipped under prefers-reduced-motion.
 */

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { stationSound } from "@/lib/stationSound";

function formatWindowPath(raw: string): string {
  const cleaned = raw.replace(/[\x00-\x1f\x7f<>]/g, "").trim() || "/unknown";
  return cleaned.length > 16 ? cleaned.slice(0, 15) + "…" : cleaned;
}

interface GhostTrainProps {
  pathname: string;
}

export default function GhostTrain({ pathname }: GhostTrainProps) {
  const prefersReduced = useReducedMotion();
  const [passKey, setPassKey] = useState(0);
  const [isPassing, setIsPassing] = useState(false);

  useEffect(() => {
    if (prefersReduced) return;

    let passEndTimer: number | undefined;

    const triggerPass = () => {
      setPassKey((k) => k + 1);
      setIsPassing(true);
      stationSound.playRumble(false);
      passEndTimer = window.setTimeout(() => {
        setIsPassing(false);
      }, 5600);
    };

    const initialTimer = window.setTimeout(triggerPass, 5000);
    const intervalId = window.setInterval(triggerPass, 30000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(intervalId);
      if (passEndTimer !== undefined) clearTimeout(passEndTimer);
    };
  }, [prefersReduced]);

  if (prefersReduced || !isPassing) {
    return null;
  }

  const windowUrls = [
    formatWindowPath(pathname),
    "/yesterday",
    "/platform-9",
    "/nowhere",
  ];

  return (
    <div className="ghost-train-track" aria-hidden="true">
      <div key={passKey} className="ghost-train-consist">
        {windowUrls.map((url, idx) => (
          <div key={idx} className="ghost-train-car">
            <div className="ghost-train-window">
              <span className="ghost-train-url">{url}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
