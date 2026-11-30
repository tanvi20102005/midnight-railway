/**
 * app/page.tsx — Home route (HTTP 200)
 * Simple placeholder. The 404 page is the star of the show.
 */
export default function Home() {
  return (
    <main
      style={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "1rem",
        fontFamily: "var(--font-mono)",
        color: "var(--text)",
        background: "var(--bg)",
        padding: "2rem",
        textAlign: "center",
      }}
    >
      <h1
        style={{
          fontFamily: "var(--font-board)",
          fontSize: "clamp(2rem, 6vw, 3.5rem)",
          fontWeight: 700,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: "#9dff7a",
        }}
      >
        You made it home.
      </h1>
      <p style={{ opacity: 0.6, fontSize: "0.9rem", maxWidth: "40ch", lineHeight: 1.7 }}>
        Safe travels. The midnight railway brought you here.
      </p>
    </main>
  );
}
