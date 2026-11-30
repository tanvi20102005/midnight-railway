# The Midnight Railway

An atmospheric, accessible **404 station** built with Next.js App Router. Missing URLs become departures at **Platform 404** — complete with a split-flap board, stopped wall clock, lantern exploration, a passing ghost train, and a printable boarding ticket home.

## Concept

Instead of a dead-end error page, any unmatched route lands on a quiet midnight railway platform. Visitors who just want to leave can always click **Take the last train home** immediately; curious visitors can explore the station, uncover three clues, unlock the **11:47** train, and ride it back to the **Station Lobby**.

## How to Try It

1. **Station Lobby (`/`)**: Start at `http://localhost:3000/` and type any destination into **"Where were you trying to go?"** (e.g. `secret/room`) to land on a personalized 404.
2. **Preset Story Routes**: Try `/admin`, `/login`, `/about`, `/contact`, or `/pricing` for custom board titles, ghost-train names, and messages.
3. **Any Random URL**: Visit `/ghost`, `/a/b/c`, or `/x/y/z/w` for a deterministic, hash-selected station story.

## Features

- **Split-Flap Departure Board**: 5 interactive button rows with 3D CSS split-flap tiles, `clamp()` responsive sizing, 360px line wrapping, and hover/lantern letter scramble.
- **Lantern Mode & 3 Clues**: A 38% dark tint with an eased warm amber lantern (mouse, touch offset above finger, and arrow keys) reveals scratched wall text, a torn timetable, and a ghost passenger silhouette. Collecting all 3 clues (clock, wall text, timetable) unlocks the **11:47** train.
- **Ghost Train**: Every ~30 seconds, a GPU-friendly silhouette train crosses behind the board with missing URLs in its lit windows.
- **Optional Audio & Announcer**: Howler.js ambient hum, flap clatter, announcement chime, and passing train rumble (off by default, lazy-loaded on click), plus optional `window.speechSynthesis` station announcements.
- **Personal Ticket PNG**: On arrival, generates a boarding ticket with the visitor's sanitized path, `TO: HOME`, timestamp, and a downloadable PNG via `<canvas>`.

## Stack

- **Framework**: Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **Styling**: Tailwind CSS v4, CSS custom properties, inline SVG grain/vignette
- **Animation & 3D**: Motion (`motion`), Three.js + `@react-three/fiber` (lazy-loaded with `next/dynamic`)
- **Audio**: Howler.js (`howler`, lazy-loaded on user opt-in)

## Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` for the Station Lobby or `http://localhost:3000/lost-ticket` for Platform 404.

For a production build:

```bash
npm run build
npm run start
```

## How the Real 404 Works

- `app/not-found.tsx` is a Next.js App Router **Server Component** boundary.
- Any unmatched route (`/ghost`, `/a/b/c`, `/x/y/z/w`) automatically returns a true **HTTP 404** status code with zero `[...slug]` catch-all routes and zero redirects.
- `app/page.tsx` serves the Station Lobby at `/` with **HTTP 200**.

## Accessibility Notes

- **Contrast**: All foreground text, muted labels (`#9c878b`), and controls meet WCAG **4.5:1** contrast against the `#12090c` / `#0d0608` background, even with Lantern Mode active.
- **Reduced Motion**: Under `prefers-reduced-motion: reduce`, animations, flicker, split-flap flips, scramble, ghost train, and the 3D canvas are disabled, flap clatter is silenced, and **Lights: On** is enabled by default.
- **Keyboard & Screen Readers**: Full `Tab` navigation with visible `:focus-visible` rings, `Skip to content` link, `aria-live="polite"` regions for the board, announcements, and clue status, arrow-key lantern movement, and screen-reader text for all hidden clues.
- **Never Trapped**: **Take the last train home**, **Lights on**, and **Show me the way** are always reachable.

## Intentionally Optional

The following layers are purely decorative and can be skipped or disabled without affecting navigation or core 404 functionality:
- Three.js dust particles & light beam (skipped on `< 480px`, `<= 4` CPU cores, `prefers-reduced-motion`, or missing WebGL)
- Lantern darkness & hidden clue hunt (`Lights on` and `Show me the way` bypass it)
- Ghost train silhouette & Howler/Web Speech audio (off by default)

## AI_DISCLOSURE

> *(Author to review and edit before final submission.)*

- **Antigravity (AI Coding Assistant)**: Assisted with Next.js App Router 404 architecture, split-flap CSS/React components, Three.js atmosphere & fallbacks, Howler audio synthesis/integration, accessibility auditing, and documentation.
