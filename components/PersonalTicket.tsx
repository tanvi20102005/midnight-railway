"use client";

/**
 * components/PersonalTicket.tsx
 *
 * Displayed on the ending screen:
 *  - Visitor's typed path (escaped & cleanly truncated)
 *  - "TO: HOME"
 *  - Date/time stamp
 *  - Vintage railway stamp SVG
 *  - "Download ticket" button exporting a crisp PNG via HTML5 <canvas>
 */

import { useMemo } from "react";

function sanitizeTicketPath(raw: string): string {
  // Strip control characters and angle brackets, keep as plain text
  const cleaned = raw.replace(/[\x00-\x1f\x7f<>]/g, "").trim() || "/";
  return cleaned.length > 26 ? cleaned.slice(0, 25) + "…" : cleaned;
}

interface PersonalTicketProps {
  pathname: string;
}

export default function PersonalTicket({ pathname }: PersonalTicketProps) {
  const safePath = useMemo(() => sanitizeTicketPath(pathname), [pathname]);

  const issuedAt = useMemo(() => {
    const now = new Date();
    const date = now.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    });
    const time = now.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
    return `${date} · ${time}`;
  }, []);

  const handleDownload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 760;
    canvas.height = 360;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Background
    ctx.fillStyle = "#12090c";
    ctx.fillRect(0, 0, 760, 360);

    // Ticket body
    ctx.fillStyle = "#1a0d10";
    ctx.strokeStyle = "#9c878b";
    ctx.lineWidth = 2;
    ctx.fillRect(24, 24, 712, 312);
    ctx.strokeRect(24, 24, 712, 312);

    // Inner dashed line
    ctx.save();
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = "rgba(241, 230, 214, 0.25)";
    ctx.beginPath();
    ctx.moveTo(520, 36);
    ctx.lineTo(520, 324);
    ctx.stroke();
    ctx.restore();

    // Header
    ctx.fillStyle = "#9c878b";
    ctx.font = "600 14px monospace";
    ctx.fillText("THE MIDNIGHT RAILWAY · PLATFORM 404", 48, 66);

    // FROM
    ctx.fillStyle = "#9c878b";
    ctx.font = "13px monospace";
    ctx.fillText("FROM (LOST LINE)", 48, 114);

    ctx.fillStyle = "#ff5c61";
    ctx.font = "bold 22px monospace";
    ctx.fillText(safePath, 48, 144);

    // TO: HOME
    ctx.fillStyle = "#9c878b";
    ctx.font = "13px monospace";
    ctx.fillText("DESTINATION", 48, 196);

    ctx.fillStyle = "#9dff7a";
    ctx.font = "bold 36px sans-serif";
    ctx.fillText("TO: HOME", 48, 238);

    // Issued timestamp
    ctx.fillStyle = "#f1e6d6";
    ctx.font = "13px monospace";
    ctx.fillText(`ISSUED: ${issuedAt}`, 48, 296);

    // Circular railway stamp on right stub
    ctx.save();
    ctx.translate(626, 180);
    ctx.rotate(-0.18);
    ctx.strokeStyle = "#ff5c61";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 52, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#ff5c61";
    ctx.textAlign = "center";
    ctx.font = "bold 12px monospace";
    ctx.fillText("PLATFORM 404", 0, -18);
    ctx.font = "bold 20px monospace";
    ctx.fillText("11:47", 0, 8);
    ctx.font = "bold 11px monospace";
    ctx.fillText("SAFE TRAVELS", 0, 28);
    ctx.restore();

    const dataUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = "midnight-railway-ticket.png";
    link.click();
  };

  return (
    <div className="ticket-wrap">
      <div className="ticket-card" aria-label="Personal boarding ticket">
        <div className="ticket-main">
          <p className="ticket-eyebrow">The Midnight Railway · Platform 404</p>

          <div className="ticket-field">
            <span className="ticket-label">From</span>
            <span className="ticket-from">{safePath}</span>
          </div>

          <div className="ticket-field">
            <span className="ticket-label">Destination</span>
            <span className="ticket-to">TO: HOME</span>
          </div>

          <p className="ticket-issued">Issued: {issuedAt}</p>
        </div>

        <div className="ticket-stub" aria-hidden="true">
          <svg
            width="96"
            height="96"
            viewBox="0 0 110 110"
            className="ticket-stamp-svg"
          >
            <circle
              cx="55"
              cy="55"
              r="48"
              fill="none"
              stroke="#ff5c61"
              strokeWidth="2.5"
            />
            <circle
              cx="55"
              cy="55"
              r="40"
              fill="none"
              stroke="#ff5c61"
              strokeWidth="1"
            />
            <text
              x="55"
              y="38"
              textAnchor="middle"
              fill="#ff5c61"
              fontSize="8.5"
              fontFamily="monospace"
              fontWeight="bold"
            >
              PLATFORM 404
            </text>
            <text
              x="55"
              y="60"
              textAnchor="middle"
              fill="#ff5c61"
              fontSize="16"
              fontFamily="monospace"
              fontWeight="bold"
            >
              11:47
            </text>
            <text
              x="55"
              y="76"
              textAnchor="middle"
              fill="#ff5c61"
              fontSize="8"
              fontFamily="monospace"
              fontWeight="bold"
            >
              SAFE TRAVELS
            </text>
          </svg>
        </div>
      </div>

      <button
        type="button"
        className="btn-download-ticket"
        onClick={handleDownload}
      >
        Download ticket
      </button>
    </div>
  );
}
