import { motion, useTransform, type MotionValue } from "framer-motion";
import { Fragment, type ReactNode } from "react";
import type { RevealEffect, ShowcaseSettings } from "@/lib/showcase-settings";
import type { QuoteSlide } from "@/lib/types";

type Props = QuoteSlide["translations"]["fr"] & {
  elapsed: MotionValue<number>;
  fullyVisible: boolean;
  animation: ShowcaseSettings["animation"];
  blockCount: ShowcaseSettings["blockCount"];
  revealDuration: number;
  revealEffect: RevealEffect;
};

const revealStart = 0.25;

function splitIntoBlocks(
  text: string,
  animation: ShowcaseSettings["animation"],
  requestedCount: ShowcaseSettings["blockCount"],
) {
  const words = Array.from(text.matchAll(/\S+/gu));
  if (animation === "words") return words.map((word) => [word]);
  if (animation !== "blocks" || words.length < 2) return [words];

  const blockCount = requestedCount === "auto"
    ? Math.min(4, Math.ceil(words.length / 12))
    : Math.min(requestedCount, words.length);
  const radius = Math.min(3, Math.floor(words.length / (2 * blockCount)));
  const boundaries = [0];

  for (let block = 1; block < blockCount; block++) {
    const earliest = boundaries[block - 1] + 1;
    const latest = words.length - (blockCount - block);
    const target = Math.max(earliest, Math.min(latest, Math.round((block * words.length) / blockCount)));
    let boundary = target;
    let bestScore = 0;

    for (let candidate = Math.max(earliest, target - radius); candidate <= Math.min(latest, target + radius); candidate++) {
      const word = words[candidate - 1][0];
      const priority = /[.!?;:]$/u.test(word) ? 2 : /,$/u.test(word) ? 1 : 0;
      const score = priority * 4 - Math.abs(candidate - target);

      if (score > bestScore) {
        boundary = candidate;
        bestScore = score;
      }
    }

    boundaries.push(boundary);
  }

  boundaries.push(words.length);
  return boundaries.slice(0, -1).map((start, index) => words.slice(start, boundaries[index + 1]));
}

function QuoteBlock({
  children,
  start,
  end,
  elapsed,
  fullyVisible,
  effect,
}: {
  children: ReactNode;
  start: number;
  end: number;
  elapsed: MotionValue<number>;
  fullyVisible: boolean;
  effect: RevealEffect;
}) {
  const opacity = useTransform(elapsed, [start - 0.001, start, end], [0, effect.opacity / 100, 1]);
  // Scale values entered in pixels for the 1280px capture frame with the preview.
  const filter = useTransform(elapsed, [start, end], [`blur(${effect.blur / 12.8}cqw)`, "blur(0cqw)"]);
  const top = useTransform(elapsed, [start, end], [`${effect.offset / 12.8}cqw`, "0cqw"]);

  return (
    <motion.span
      className="quote-block"
      style={fullyVisible ? { opacity: 1, filter: "none", top: 0 } : { opacity, filter, top }}
    >
      {children}
    </motion.span>
  );
}

export function AnimatedQuote({
  text, emphasis, elapsed, fullyVisible, animation, blockCount, revealDuration, revealEffect,
}: Props) {
  const emphasisRanges = [emphasis].flat().flatMap((phrase) => {
    const start = ` ${text} `.indexOf(` ${phrase} `);
    return start === -1 ? [] : [{ start, end: start + phrase.length }];
  });
  const blocks = splitIntoBlocks(text, animation, blockCount);
  const revealWindow = revealDuration - revealStart;
  const fade = blocks.length <= 1 ? revealWindow : Math.min(0.3, 1.5 * revealWindow / blocks.length);
  const stagger = (revealWindow - fade) / Math.max(1, blocks.length - 1);

  return (
    <blockquote className="quote-text" data-long={text.length > 135}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {blocks.map((words, index) => (
          <Fragment key={index}>
            {index > 0 && " "}
            <QuoteBlock
              start={revealStart + stagger * index}
              end={revealStart + stagger * index + fade}
              elapsed={elapsed}
              fullyVisible={fullyVisible}
              effect={revealEffect}
            >
              {words.map(({ 0: word, index: offset }, wordIndex) => {
                const emphasized = emphasisRanges.some(({ start, end }) => offset >= start && offset < end);

                return (
                  <Fragment key={offset}>
                    {wordIndex > 0 && " "}
                    {emphasized ? <strong>{word}</strong> : word}
                  </Fragment>
                );
              })}
            </QuoteBlock>
          </Fragment>
        ))}
      </span>
    </blockquote>
  );
}
