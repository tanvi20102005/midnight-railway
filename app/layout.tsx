import type { Metadata } from "next";
import { Barlow_Condensed, Share_Tech_Mono } from "next/font/google";
import "./globals.css";

// Condensed sans for the departure board
const barlowCondensed = Barlow_Condensed({
  variable: "--font-board",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

// Monospace for the clock and paths
const shareTechMono = Share_Tech_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: "The Midnight Railway — 404",
  description:
    "The page you were looking for isn't on this line. Nothing is wrong with you. The station just lost it.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${barlowCondensed.variable} ${shareTechMono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
