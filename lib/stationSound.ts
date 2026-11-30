"use client";

/**
 * lib/stationSound.ts
 *
 * Thin Howler.js wrapper for The Midnight Railway:
 *  - Off by default, no autoplay
 *  - Lazily initializes Howl instances only after user clicks unmute
 *  - Caps volumes low (hum 0.12, flap 0.18, chime 0.16)
 *  - Respects prefers-reduced-motion for flap clatter
 */

import { Howl } from "howler";

class StationSoundController {
  private hum: Howl | null = null;
  private flap: Howl | null = null;
  private chime: Howl | null = null;
  private enabled = false;

  private ensureInit() {
    if (!this.hum) {
      this.hum = new Howl({
        src: ["/audio/station-hum.mp3"],
        loop: true,
        volume: 0.12,
      });
    }
    if (!this.flap) {
      this.flap = new Howl({
        src: ["/audio/flap-clatter.mp3"],
        volume: 0.18,
      });
    }
    if (!this.chime) {
      this.chime = new Howl({
        src: ["/audio/announcement-chime.mp3"],
        volume: 0.16,
      });
    }
  }

  public setEnabled(next: boolean) {
    this.enabled = next;
    if (next) {
      this.ensureInit();
      if (this.hum && !this.hum.playing()) {
        this.hum.play();
      }
    } else {
      this.hum?.pause();
      this.flap?.stop();
      this.chime?.stop();
    }
  }

  public playFlap(prefersReduced: boolean) {
    if (!this.enabled || prefersReduced) return;
    this.ensureInit();
    this.flap?.play();
  }

  public playChime() {
    if (!this.enabled) return;
    this.ensureInit();
    this.chime?.play();
  }

  public dispose() {
    this.hum?.unload();
    this.flap?.unload();
    this.chime?.unload();
    this.hum = null;
    this.flap = null;
    this.chime = null;
    this.enabled = false;
  }
}

export const stationSound = new StationSoundController();
