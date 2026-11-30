"use client";

/**
 * components/SplitFlap.tsx
 *
 * A single split-flap character tile and a row of them.
 *
 * SplitFlapChar — renders one character with a CSS 3D flip animation.
 *   Props:
 *     char     — the character to display (single char or " ")
 *     index    — position in the row (drives --sf-idx stagger delay)
 *     animate  — whether to play the flip (false when reduced-motion)
 *
 * SplitFlapRow — takes a string, maps to <SplitFlapChar> per character,
 *   with Motion staggered entrance and CSS flip animations.
 *   Props:
 *     text     — the destination string to display
 *     maxChars — truncate to this many characters (default 20)
 *     animate  — master switch
 */

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

// ─── Allowed character set for the board ─────────────────────────────────────
// Everything outside this set maps to a space tile.
const BOARD_CHARS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-./_ ▒";

function normalise(char: string): string {
  const upper = char.toUpperCase();
  return BOARD_CHARS.includes(upper) ? upper : " ";
}

// ─── Single Tile ─────────────────────────────────────────────────────────────
interface SplitFlapCharProps {
  /** The character to show */
  char: string;
  /** Optional initial character to flip from on mount */
  initialChar?: string;
  /** Position in row — sets CSS --sf-idx for stagger delay */
  index: number;
  /** Whether the flip animation should play */
  animate: boolean;
}

export function SplitFlapChar({
  char,
  initialChar,
  index,
  animate,
}: SplitFlapCharProps) {
  const displayChar = normalise(char);
  const tileRef = useRef<HTMLSpanElement>(null);

  // Track whether we've already triggered the flip for this char value
  const prevChar = useRef<string | null>(
    initialChar !== undefined ? normalise(initialChar) : null
  );
  const [isFlipping, setIsFlipping] = useState(false);

  useEffect(() => {
    if (!animate) return;
    if (prevChar.current === null) {
      // First render — no flip, just show char
      prevChar.current = displayChar;
      return;
    }
    if (prevChar.current !== displayChar) {
      // New character — trigger flip
      setIsFlipping(true);
      // Duration: (index * stagger) + flip duration + a little buffer
      // We use CSS vars so we read computed values
      const el = tileRef.current;
      const style = el ? getComputedStyle(el) : null;
      const dur =
        parseFloat(style?.getPropertyValue("--flip-dur") ?? "0.32") * 1000;
      const stagger =
        parseFloat(style?.getPropertyValue("--flip-stagger") ?? "0.055") * 1000;
      const totalMs = index * stagger + dur * 1.6 + 50;

      const id = setTimeout(() => setIsFlipping(false), totalMs);
      prevChar.current = displayChar;
      return () => clearTimeout(id);
    }
  }, [displayChar, animate, index]);

  return (
    <span
      ref={tileRef}
      className={`sf-tile${isFlipping ? " flipping" : ""}`}
      style={{ "--sf-idx": index } as React.CSSProperties}
      aria-hidden="true" /* Row's aria-label handles screen readers */
    >
      {/* Top half — shows current char */}
      <span className="sf-top">
        <span>{displayChar}</span>
      </span>
      {/* Bottom half — reveals next char (same char while not flipping) */}
      <span className="sf-bottom">
        <span>{displayChar}</span>
      </span>
    </span>
  );
}

// ─── Row of Tiles ─────────────────────────────────────────────────────────────
interface SplitFlapRowProps {
  /** Destination text to render */
  text: string;
  /** Optional initial text to flip from on mount */
  initialText?: string;
  /** Maximum characters to display — excess is silently truncated */
  maxChars?: number;
  /** If false (prefers-reduced-motion), render static text with no flips */
  animate?: boolean;
}

export function SplitFlapRow({
  text,
  initialText,
  maxChars = 20,
  animate,
}: SplitFlapRowProps) {
  const prefersReduced = useReducedMotion();
  // animate prop can be explicitly overridden; otherwise respect OS pref
  const shouldAnimate = animate !== undefined ? animate : !prefersReduced;

  // Pad / truncate to maxChars, convert to uppercase
  const normalised = text.toUpperCase().slice(0, maxChars);
  const padded = normalised.padEnd(maxChars, " ");
  const initialPadded =
    initialText !== undefined
      ? initialText.toUpperCase().slice(0, maxChars).padEnd(maxChars, " ")
      : undefined;

  return (
    <span className="board-dest" role="presentation">
      {padded.split("").map((ch, i) => (
        <SplitFlapChar
          key={i}
          char={ch}
          initialChar={initialPadded?.[i]}
          index={i}
          animate={shouldAnimate}
        />
      ))}
    </span>
  );
}
