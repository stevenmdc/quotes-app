import { useMemo, useSyncExternalStore } from "react";

export const animationModes = ["blocks", "words", "whole", "none"] as const;
export const blockCounts = ["auto", 2, 3, 4, 5, 6, 7, 8] as const;
export const fontChoices = ["condensed", "serif", "sans"] as const;
export const animationSpeeds = [0.5, 0.75, 1, 1.25, 1.5, 2] as const;
export const slideDuration = { min: 4, max: 20 };
export const textRevealDuration = { min: 0.5, step: 0.5 };
export const revealEffectControls = {
  blur: { min: 0, max: 20, step: 1, unit: "px", defaultValue: 3 },
  offset: { min: -24, max: 24, step: 1, unit: "px", defaultValue: 0 },
  opacity: { min: 0, max: 100, step: 5, unit: "%", defaultValue: 0 },
} as const;

export type RevealEffect = Record<keyof typeof revealEffectControls, number>;

export function maxTextRevealDuration(duration: number) {
  return duration - 1.5;
}

export type ShowcaseSettings = {
  animation: (typeof animationModes)[number];
  blockCount: (typeof blockCounts)[number];
  speed: (typeof animationSpeeds)[number];
  font: (typeof fontChoices)[number];
  bold: boolean;
  duration: number;
  revealDuration: number;
  revealEffect: RevealEffect;
};

const defaults: ShowcaseSettings = {
  animation: "blocks",
  blockCount: "auto",
  speed: 1,
  font: "condensed",
  bold: true,
  duration: 6,
  revealDuration: 1.5,
  revealEffect: {
    blur: revealEffectControls.blur.defaultValue,
    offset: revealEffectControls.offset.defaultValue,
    opacity: revealEffectControls.opacity.defaultValue,
  },
};

const storageKey = "quotes-showcase-settings";
const settingsChange = "quotes-settings-change";
let sessionSettings: string | null = null;

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(settingsChange, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(settingsChange, onChange);
  };
}

function readStorage() {
  try {
    return window.localStorage.getItem(storageKey);
  } catch {
    return sessionSettings;
  }
}

function serverSnapshot() {
  return null;
}

function readEffectValue(key: keyof RevealEffect, value: unknown) {
  const { min, max, step, defaultValue } = revealEffectControls[key];
  return typeof value === "number" && value >= min && value <= max && Number.isInteger((value - min) / step)
    ? value
    : defaultValue;
}

function readSettings(raw: string | null): ShowcaseSettings {
  if (!raw) return defaults;

  try {
    const stored = JSON.parse(raw) as Partial<ShowcaseSettings> | null;
    if (!stored) return defaults;

    const { animation, blockCount, speed, font, bold, duration, revealDuration, revealEffect } = stored;
    const validDuration = typeof duration === "number" && Number.isInteger(duration) &&
      duration >= slideDuration.min && duration <= slideDuration.max ? duration : defaults.duration;
    const validRevealDuration = typeof revealDuration === "number" && Number.isInteger(revealDuration / textRevealDuration.step) &&
      revealDuration >= textRevealDuration.min ? revealDuration : defaults.revealDuration;

    return {
      animation: animation && animationModes.includes(animation) ? animation : defaults.animation,
      blockCount: blockCount !== undefined && blockCounts.includes(blockCount) ? blockCount : defaults.blockCount,
      speed: speed && animationSpeeds.includes(speed) ? speed : defaults.speed,
      font: font && fontChoices.includes(font) ? font : defaults.font,
      bold: typeof bold === "boolean" ? bold : defaults.bold,
      duration: validDuration,
      revealDuration: Math.min(validRevealDuration, maxTextRevealDuration(validDuration)),
      revealEffect: {
        blur: readEffectValue("blur", revealEffect?.blur),
        offset: readEffectValue("offset", revealEffect?.offset),
        opacity: readEffectValue("opacity", revealEffect?.opacity),
      },
    };
  } catch {
    return defaults;
  }
}

export function updateShowcaseSetting<Key extends keyof ShowcaseSettings>(key: Key, value: ShowcaseSettings[Key]) {
  sessionSettings = JSON.stringify({ ...readSettings(readStorage()), [key]: value });
  try {
    window.localStorage.setItem(storageKey, sessionSettings);
  } catch {
    // Keep settings available for this page when browser storage is disabled.
  }
  window.dispatchEvent(new Event(settingsChange));
}

export function useShowcaseSettings() {
  const raw = useSyncExternalStore(subscribe, readStorage, serverSnapshot);
  return useMemo(() => readSettings(raw), [raw]);
}
