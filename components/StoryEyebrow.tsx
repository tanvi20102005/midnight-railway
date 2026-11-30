"use client";

import { usePathname } from "next/navigation";
import { getUrlStory } from "@/lib/stories";

export default function StoryEyebrow() {
  const pathname = usePathname() ?? "/";
  const story = getUrlStory(pathname);

  return (
    <p
      style={{
        fontFamily: "var(--font-mono)",
        fontSize: "0.7rem",
        letterSpacing: "0.22em",
        textTransform: "uppercase",
        color: "var(--color-muted)",
      }}
    >
      {story.boardTitle}
    </p>
  );
}
