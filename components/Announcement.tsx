"use client";

/**
 * components/Announcement.tsx
 *
 * Station announcement line under the board.
 * Rotates through 3 lines every ~8 seconds with a soft fade
 * (no fade under prefers-reduced-motion).
 * Pauses rotation while hovered or focused.
 * Kept in an aria-live="polite" region.
 *
 * Optional spoken announcer: when soundEnabled is true and
 * window.speechSynthesis is supported, speaks each announcement in English
 * (low pitch, slow rate), stopping immediately when muted or tab is hidden.
 */

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

const ANNOUNCEMENTS = [
  "Passengers who are lost may still be found.",
  "Please mind the gap between where you are and where you meant to go.",
  "The 11:47 has no destination. It has never left empty.",
] as const;

const ROTATE_INTERVAL_MS = 8000;

interface AnnouncementProps {
  /** Called each time the announcement rotates to a new line */
  onRotate?: () => void;
  /** Whether station sound is enabled */
  soundEnabled?: boolean;
}

function stopSpeech() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export default function Announcement({
  onRotate,
  soundEnabled = false,
}: AnnouncementProps) {
  const prefersReduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const onRotateRef = useRef(onRotate);

  useEffect(() => {
    onRotateRef.current = onRotate;
  }, [onRotate]);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length);
      onRotateRef.current?.();
    }, ROTATE_INTERVAL_MS);
    return () => clearInterval(id);
  }, [paused]);

  const currentLine = ANNOUNCEMENTS[index];

  // Optional speechSynthesis announcer when sound is ON
  useEffect(() => {
    if (
      !soundEnabled ||
      typeof window === "undefined" ||
      !("speechSynthesis" in window) ||
      typeof SpeechSynthesisUtterance === "undefined"
    ) {
      stopSpeech();
      return;
    }

    if (document.visibilityState === "hidden") {
      stopSpeech();
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(currentLine);
    utterance.lang = "en-US";
    utterance.pitch = 0.8;
    utterance.rate = 0.85;
    utterance.volume = 0.7;
    window.speechSynthesis.speak(utterance);

    return () => {
      window.speechSynthesis.cancel();
    };
  }, [soundEnabled, currentLine]);

  // Stop speech immediately if the tab becomes hidden
  useEffect(() => {
    const onVisChange = () => {
      if (document.visibilityState === "hidden") {
        stopSpeech();
      }
    };
    document.addEventListener("visibilitychange", onVisChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisChange);
      stopSpeech();
    };
  }, []);

  return (
    <div
      className="announcement"
      role="status"
      aria-live="polite"
      aria-atomic="true"
      aria-label="Station announcement"
      tabIndex={0}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {prefersReduced ? (
        <span>{currentLine}</span>
      ) : (
        <AnimatePresence mode="wait">
          <motion.span
            key={index}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: "easeInOut" }}
            style={{ display: "inline-block" }}
          >
            {currentLine}
          </motion.span>
        </AnimatePresence>
      )}
    </div>
  );
}
