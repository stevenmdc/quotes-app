import { X } from "lucide-react";
import type { ReactNode, RefObject } from "react";
import {
  animationModes,
  animationSpeeds,
  blockCounts,
  fontChoices,
  maxTextRevealDuration,
  revealEffectControls,
  slideDuration,
  textRevealDuration,
  updateShowcaseSetting,
  type RevealEffect,
  type ShowcaseSettings,
} from "@/lib/showcase-settings";
import type { Language } from "@/lib/types";

const fontNames = { condensed: "Roboto Condensed", serif: "Playfair Display", sans: "Inter" };
const effectKeys = Object.keys(revealEffectControls) as (keyof RevealEffect)[];

const labels = {
  fr: {
    title: "Paramètres",
    close: "Fermer",
    animation: ["Animation", "Choisis comment la citation apparaît."],
    modes: { blocks: "Par blocs", words: "Mot par mot", whole: "En un seul bloc", none: "Sans animation" },
    blocks: ["Nombre de blocs", "Choisis combien de groupes de texte apparaissent à la suite."],
    automatic: "Automatique",
    reveal: ["Durée de révélation", "Temps écoulé avant que la citation soit entièrement visible."],
    effect: "Effet de révélation",
    effectControls: {
      blur: ["Flou initial", "Règle l’intensité du flou qui se dissipe à l’apparition."],
      offset: ["Déplacement vertical", "Une valeur positive fait monter le texte, une valeur négative le fait descendre."],
      opacity: ["Opacité initiale", "Visibilité du texte au début de son apparition."],
    },
    speed: ["Vitesse", "Règle le rythme d’apparition du portrait et du nom."],
    font: ["Typographie", "Choisis la police des citations."],
    bold: ["Mots en gras", "Mets en gras les mots et expressions clés."],
    duration: ["Durée", "Temps total par slide, transitions comprises."],
  },
  en: {
    title: "Settings",
    close: "Close",
    animation: ["Animation", "Choose how the quote appears."],
    modes: { blocks: "In blocks", words: "Word by word", whole: "All at once", none: "No animation" },
    blocks: ["Number of blocks", "Choose how many groups of text appear in sequence."],
    automatic: "Automatic",
    reveal: ["Reveal duration", "Time until the entire quote is visible."],
    effect: "Reveal effect",
    effectControls: {
      blur: ["Initial blur", "Set how much blur dissipates as the text appears."],
      offset: ["Vertical movement", "Positive values make the text rise. Negative values make it descend."],
      opacity: ["Initial opacity", "Set how visible the text is when its reveal begins."],
    },
    speed: ["Speed", "Set how quickly the portrait and author appear."],
    font: ["Typography", "Choose the typeface for quotes."],
    bold: ["Bold words", "Highlight key words and phrases in bold."],
    duration: ["Duration", "Total time per slide, including transitions."],
  },
};

function SettingRow({ id, label, description, children }: {
  id: string;
  label: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="settings-row">
      <label htmlFor={id}>{label}</label>
      <div className="settings-field">
        <p id={`${id}-description`}>{description}</p>
        {children}
      </div>
    </div>
  );
}

export function SettingsDialog({ dialogRef, language, settings }: {
  dialogRef: RefObject<HTMLDialogElement | null>;
  language: Language;
  settings: ShowcaseSettings;
}) {
  const copy = labels[language];

  return (
    <dialog
      ref={dialogRef}
      id="showcase-settings"
      className="settings-dialog"
      aria-labelledby="settings-title"
    >
      <header className="settings-header">
        <h1 id="settings-title">{copy.title}</h1>
        <button className="icon-control" type="button" aria-label={copy.close} onClick={() => dialogRef.current?.close()}>
          <X size={17} aria-hidden="true" />
        </button>
      </header>
      <div className="settings-rows">
        <SettingRow id="setting-animation" label={copy.animation[0]} description={copy.animation[1]}>
          <select
            id="setting-animation"
            aria-describedby="setting-animation-description"
            value={settings.animation}
            onChange={(event) => updateShowcaseSetting("animation", event.target.value as ShowcaseSettings["animation"])}
          >
            {animationModes.map((mode) => <option key={mode} value={mode}>{copy.modes[mode]}</option>)}
          </select>
        </SettingRow>
        {settings.animation === "blocks" && (
          <SettingRow id="setting-block-count" label={copy.blocks[0]} description={copy.blocks[1]}>
            <select
              id="setting-block-count"
              aria-describedby="setting-block-count-description"
              value={settings.blockCount}
              onChange={(event) => {
                const count = blockCounts.find((option) => String(option) === event.target.value);
                if (count !== undefined) updateShowcaseSetting("blockCount", count);
              }}
            >
              {blockCounts.map((count) => (
                <option key={count} value={count}>{count === "auto" ? copy.automatic : count}</option>
              ))}
            </select>
          </SettingRow>
        )}
        <SettingRow id="setting-reveal-duration" label={copy.reveal[0]} description={copy.reveal[1]}>
          <div className="settings-range">
            <input
              id="setting-reveal-duration"
              type="range"
              aria-describedby="setting-reveal-duration-description"
              min={textRevealDuration.min}
              max={maxTextRevealDuration(settings.duration)}
              step={textRevealDuration.step}
              value={settings.revealDuration}
              disabled={settings.animation === "none"}
              onChange={(event) => updateShowcaseSetting("revealDuration", event.target.valueAsNumber)}
            />
            <output htmlFor="setting-reveal-duration">{settings.revealDuration.toLocaleString(language)} s</output>
          </div>
        </SettingRow>
        <details className="settings-effect">
          <summary>{copy.effect}</summary>
          <fieldset disabled={settings.animation === "none"} aria-label={copy.effect}>
            {effectKeys.map((key) => {
              const id = `setting-reveal-${key}`;
              const { min, max, step, unit } = revealEffectControls[key];
              const [label, description] = copy.effectControls[key];
              const value = settings.revealEffect[key];

              return (
                <SettingRow key={key} id={id} label={label} description={description}>
                  <div className="settings-range">
                    <input
                      id={id}
                      type="range"
                      aria-describedby={`${id}-description`}
                      min={min}
                      max={max}
                      step={step}
                      value={value}
                      onChange={(event) => updateShowcaseSetting("revealEffect", {
                        ...settings.revealEffect,
                        [key]: event.target.valueAsNumber,
                      })}
                    />
                    <output htmlFor={id}>{value.toLocaleString(language)} {unit}</output>
                  </div>
                </SettingRow>
              );
            })}
          </fieldset>
        </details>
        <SettingRow id="setting-speed" label={copy.speed[0]} description={copy.speed[1]}>
          <select
            id="setting-speed"
            aria-describedby="setting-speed-description"
            value={settings.speed}
            disabled={settings.animation === "none"}
            onChange={(event) => updateShowcaseSetting("speed", Number(event.target.value) as ShowcaseSettings["speed"])}
          >
            {animationSpeeds.map((speed) => <option key={speed} value={speed}>{speed.toLocaleString(language)}×</option>)}
          </select>
        </SettingRow>
        <SettingRow id="setting-font" label={copy.font[0]} description={copy.font[1]}>
          <select
            id="setting-font"
            aria-describedby="setting-font-description"
            value={settings.font}
            onChange={(event) => updateShowcaseSetting("font", event.target.value as ShowcaseSettings["font"])}
          >
            {fontChoices.map((font) => <option key={font} value={font}>{fontNames[font]}</option>)}
          </select>
        </SettingRow>
        <SettingRow id="setting-bold" label={copy.bold[0]} description={copy.bold[1]}>
          <input
            id="setting-bold"
            className="settings-switch"
            type="checkbox"
            role="switch"
            aria-describedby="setting-bold-description"
            checked={settings.bold}
            onChange={(event) => updateShowcaseSetting("bold", event.target.checked)}
          />
        </SettingRow>
        <SettingRow id="setting-duration" label={copy.duration[0]} description={copy.duration[1]}>
          <div className="settings-range">
            <input
              id="setting-duration"
              type="range"
              aria-describedby="setting-duration-description"
              min={slideDuration.min}
              max={slideDuration.max}
              value={settings.duration}
              onChange={(event) => updateShowcaseSetting("duration", event.target.valueAsNumber)}
            />
            <output htmlFor="setting-duration">{settings.duration} s</output>
          </div>
        </SettingRow>
      </div>
    </dialog>
  );
}
