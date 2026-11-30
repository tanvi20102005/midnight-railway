import type { Metadata } from "next";
import StationLobby from "@/components/StationLobby";

/**
 * app/page.tsx — Station Lobby (HTTP 200)
 * Warm, amber-lit counterpart to the dark 404 platform.
 */
export const metadata: Metadata = {
  title: "Station Lobby — The Midnight Railway",
  description:
    "Welcome to the Midnight Railway Station Lobby. Pick a line or look up a missing destination.",
  openGraph: {
    title: "Station Lobby — The Midnight Railway",
    description:
      "Welcome to the Midnight Railway Station Lobby. Pick a line or look up a missing destination.",
    type: "website",
  },
};

export default function Home() {
  return (
    <main className="lobby-main">
      <div className="lobby-amber-glow" aria-hidden="true" />

      <header className="lobby-header">
        <p className="lobby-eyebrow">The Midnight Railway · Main Concourse</p>
        <h1 className="lobby-title">Station Lobby</h1>
        <p className="lobby-welcome">
          Warm lanterns are lit in the concourse. You&apos;re safe on the main
          line — unless you&apos;d like to step onto a missing platform.
        </p>
      </header>

      <StationLobby />

      <footer className="lobby-footer">
        Concourse Open · All regular trains running · 11:47 departs from
        Platform 404
      </footer>
    </main>
  );
}
