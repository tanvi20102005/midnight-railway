"use client";

/**
 * components/StationLobby.tsx
 *
 * Interactive Station Lobby form on the Home page:
 *  - Input: "Where were you trying to go?"
 *  - Sanitizes to letters, numbers, dashes, slashes (max 60 chars)
 *  - Submits to /<typed-text> to trigger a personalized 404
 *  - 3 quick links to example broken URLs (/admin, /login, /about)
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

function sanitizeDestination(raw: string): string {
  const cleaned = raw
    .replace(/[^a-zA-Z0-9-/]/g, "-")
    .replace(/\/+/g, "/")
    .replace(/^\/+|\/+$/g, "")
    .slice(0, 60);
  return cleaned || "lost-ticket";
}

export default function StationLobby() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = sanitizeDestination(query);
    router.push(`/${target}`);
  };

  return (
    <section className="lobby-card" aria-label="Destination lookup">
      <form onSubmit={handleSubmit} className="lobby-form">
        <label htmlFor="lobby-dest-input" className="lobby-label">
          Where were you trying to go?
        </label>
        <div className="lobby-input-row">
          <span className="lobby-slash" aria-hidden="true">
            /
          </span>
          <input
            id="lobby-dest-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            maxLength={60}
            placeholder="lost-ticket"
            className="lobby-input"
            autoComplete="off"
          />
          <button type="submit" className="lobby-submit">
            Depart
          </button>
        </div>
      </form>

      <div className="lobby-quick">
        <span className="lobby-quick-label">Try a missing line:</span>
        <div className="lobby-quick-links">
          <Link href="/admin" className="lobby-chip">
            /admin
          </Link>
          <Link href="/login" className="lobby-chip">
            /login
          </Link>
          <Link href="/about" className="lobby-chip">
            /about
          </Link>
        </div>
      </div>
    </section>
  );
}
