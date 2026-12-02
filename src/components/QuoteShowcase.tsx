"use client";

import { ChevronLeft, ChevronRight, Scan, Settings } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useShowcaseSettings } from "@/lib/showcase-settings";
import type { Language, QuoteSlide } from "@/lib/types";
import { SettingsDialog } from "./SettingsDialog";
import { Slide } from "./Slide";

const languageKey = "quotes-language";
const languageChange = "quotes-language-change";
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
let sessionLanguage: Language = "fr";
const labels = {
  fr: {
    language: "Langue",
    pause: "Mettre en pause",
    play: "Reprendre",
    captureFrame: "Contour de capture (1280 × 720 px)",
    settings: "Paramètres",
    controls: "Commandes du diaporama",
    previous: "Citation précédente",
    next: "Citation suivante",
  },
  en: {
    language: "Language",
    pause: "Pause",
    play: "Resume",
    captureFrame: "Capture outline (1280 × 720 px)",
    settings: "Settings",
    controls: "Slideshow controls",
    previous: "Previous quote",
    next: "Next quote",
  },
};

function subscribeToLanguage(onChange: () => void) {
  window.addEventListener(languageChange, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(languageChange, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function defaultLanguage(): Language {
  return "fr";
}

function readLanguage(): Language {
  try {
    return window.localStorage.getItem(languageKey) === "en" ? "en" : "fr";
  } catch {
    return sessionLanguage;
  }
}

function selectLanguage(language: Language) {
  sessionLanguage = language;
  try {
    window.localStorage.setItem(languageKey, language);
  } catch {
    // Keep the selection for the current page when browser storage is disabled.
  }
  window.dispatchEvent(new Event(languageChange));
}

function subscribeToMotion(onChange: () => void) {
  const media = window.matchMedia(reducedMotionQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function readReducedMotion() {
  return window.matchMedia(reducedMotionQuery).matches;
}

function defaultReducedMotion() {
  return false;
}

export function QuoteShowcase({ slides }: { slides: QuoteSlide[] }) {
  const language = useSyncExternalStore(subscribeToLanguage, readLanguage, defaultLanguage);
  const [sequence, setSequence] = useState(0);
  const [paused, setPaused] = useState(false);
  const [revealedSequence, setRevealedSequence] = useState<number>();
  const [frameVisible, setFrameVisible] = useState(false);
  const settingsDialog = useRef<HTMLDialogElement>(null);
  const settings = useShowcaseSettings();
  const reducedMotion = useSyncExternalStore(subscribeToMotion, readReducedMotion, defaultReducedMotion);
  const index = (sequence % slides.length + slides.length) % slides.length;
  const current = slides[index];
  const copy = labels[language];
  const move = useCallback((direction: -1 | 1) => {
    setRevealedSequence(undefined);
    setSequence((position) => position + direction);
  }, []);
  const advance = useCallback(() => move(1), [move]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  if (!current) return null;

  return (
    <main className="showcase">
      <div className="language-corner">
        <div className="language-control" role="group" aria-label={copy.language}>
          {(["fr", "en"] as const).map((option) => (
            <button
              key={option}
              type="button"
              lang={option}
              aria-label={option === "fr" ? "Français" : "English"}
              aria-pressed={language === option}
              onClick={() => selectLanguage(option)}
            >
              {option.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
      <div className="capture-stage">
        <div
          id="capture-frame"
          className="capture-frame"
          data-outlined={frameVisible}
          data-font={settings.font}
          data-bold={settings.bold}
        >
          <Slide
            key={sequence}
            slide={current}
            language={language}
            reversed={sequence % 2 !== 0}
            paused={paused}
            reducedMotion={reducedMotion}
            revealed={paused || sequence === revealedSequence}
            settings={settings}
            onComplete={advance}
          />
        </div>
        <div className="showcase-controls" role="group" aria-label={copy.controls}>
          <button
            className="icon-control"
            type="button"
            aria-label={copy.settings}
            aria-haspopup="dialog"
            aria-controls="showcase-settings"
            title={copy.settings}
            onClick={() => settingsDialog.current?.showModal()}
          >
            <Settings size={16} aria-hidden="true" />
          </button>
          <button
            className="icon-control"
            type="button"
            aria-label={copy.previous}
            title={copy.previous}
            onClick={() => move(-1)}
          >
            <ChevronLeft size={17} aria-hidden="true" />
          </button>
          <button
            className="icon-control playback-control"
            type="button"
            aria-label={paused ? copy.play : copy.pause}
            title={paused ? copy.play : copy.pause}
            onClick={() => {
              setRevealedSequence(sequence);
              setPaused(!paused);
            }}
          >
            <span aria-hidden="true" className={paused ? "play-icon" : "pause-icon"} />
          </button>
          <button
            className="icon-control"
            type="button"
            aria-label={copy.next}
            title={copy.next}
            onClick={advance}
          >
            <ChevronRight size={17} aria-hidden="true" />
          </button>
          <button
            className="icon-control"
            type="button"
            aria-label={copy.captureFrame}
            aria-controls="capture-frame"
            aria-pressed={frameVisible}
            title={copy.captureFrame}
            onClick={() => setFrameVisible((visible) => !visible)}
          >
            <Scan size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
      <SettingsDialog dialogRef={settingsDialog} language={language} settings={settings} />
    </main>
  );
}
