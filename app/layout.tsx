import type { Metadata } from "next";
import { Barlow_Condensed, Share_Tech_Mono } from "next/font/google";
import "./globals.css";

/**
 * Condensed sans-serif for the split-flap departure board.
 * We expose the CSS variable so globals.css @theme can reference it.
 */
const boardFont = Barlow_Condensed({
  variable: "--font-board-var",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

/**
 * Monospace for the station clock, path display, copy text.
 */
const monoFont = Share_Tech_Mono({
  variable: "--font-mono-var",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: "The Midnight Railway — 404",
  description:
    "The page you were looking for isn't on this line. " +
    "Nothing is wrong with you. The station just lost it.",
  openGraph: {
    title: "The Midnight Railway — 404",
    description:
      "The page you were looking for isn't on this line. " +
      "Nothing is wrong with you. The station just lost it.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${boardFont.variable} ${monoFont.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
