"use client";

/**
 * lib/stationSound.ts
 *
 * Thin Howler.js wrapper for The Midnight Railway:
 *  - Off by default, no autoplay
 *  - Dynamically imports howler only when the user enables sound
 *  - Caps volumes low (hum 0.12, flap 0.18, chime 0.16, rumble 0.14)
 *  - Respects prefers-reduced-motion for flap clatter & train rumble
 */

import type { Howl as HowlInstance } from "howler";

class StationSoundController {
  private hum: HowlInstance | null = null;
  private flap: HowlInstance | null = null;
  private chime: HowlInstance | null = null;
  private rumble: HowlInstance | null = null;
  private initPromise: Promise<void> | null = null;
  private enabled = false;

  private ensureInit(): Promise<void> {
    if (this.hum) return Promise.resolve();
    if (this.initPromise) return this.initPromise;

    this.initPromise = import("howler").then(({ Howl }) => {
      this.hum = new Howl({
        src: ["/audio/station-hum.mp3"],
        loop: true,
        volume: 0.12,
      });
      this.flap = new Howl({
        src: ["/audio/flap-clatter.mp3"],
        volume: 0.18,
      });
      this.chime = new Howl({
        src: ["/audio/announcement-chime.mp3"],
        volume: 0.16,
      });
      this.rumble = new Howl({
        src: ["/audio/train-rumble.mp3"],
        volume: 0.14,
      });
    });

    return this.initPromise;
  }

  public setEnabled(next: boolean) {
    this.enabled = next;
    if (next) {
      void this.ensureInit().then(() => {
        if (this.enabled && this.hum && !this.hum.playing()) {
          this.hum.play();
        }
      });
    } else {
      this.hum?.pause();
      this.flap?.stop();
      this.chime?.stop();
      this.rumble?.stop();
    }
  }

  public playFlap(prefersReduced: boolean) {
    if (!this.enabled || prefersReduced) return;
    void this.ensureInit().then(() => {
      if (this.enabled) this.flap?.play();
    });
  }

  public playChime() {
    if (!this.enabled) return;
    void this.ensureInit().then(() => {
      if (this.enabled) this.chime?.play();
    });
  }

  public playRumble(prefersReduced: boolean) {
    if (!this.enabled || prefersReduced) return;
    void this.ensureInit().then(() => {
      if (this.enabled) this.rumble?.play();
    });
  }

  public dispose() {
    this.hum?.unload();
    this.flap?.unload();
    this.chime?.unload();
    this.rumble?.unload();
    this.hum = null;
    this.flap = null;
    this.chime = null;
    this.rumble = null;
    this.initPromise = null;
    this.enabled = false;
  }
}

export const stationSound = new StationSoundController();
