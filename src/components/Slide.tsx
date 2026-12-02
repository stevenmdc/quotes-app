import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect } from "react";
import type { ShowcaseSettings } from "@/lib/showcase-settings";
import type { Language, QuoteSlide } from "@/lib/types";
import { AnimatedQuote } from "./AnimatedQuote";
import { ProfileImage } from "./ProfileImage";

export function Slide({
  slide,
  language,
  reversed,
  paused,
  reducedMotion,
  revealed,
  settings,
  onComplete,
}: {
  slide: QuoteSlide;
  language: Language;
  reversed: boolean;
  paused: boolean;
  reducedMotion: boolean;
  revealed: boolean;
  settings: ShowcaseSettings;
  onComplete: () => void;
}) {
  const { animation, blockCount, speed, duration, revealDuration, revealEffect } = settings;
  const elapsed = useMotionValue(0);
  const entranceElapsed = useTransform(elapsed, (seconds) => seconds * speed);
  const animationsOff = animation === "none";
  const opacity = useTransform(
    elapsed,
    [0, 0.2, duration - 0.6, duration],
    [reducedMotion ? 0 : 1, 1, 1, 0],
  );
  const authorStart = Math.max(0.8 / speed, revealDuration - 0.3);
  const authorEnd = authorStart + 0.45 / speed;
  const authorOpacity = useTransform(elapsed, [authorStart, authorEnd], [0, 1]);
  const authorY = useTransform(elapsed, [authorStart, authorEnd], [8, 0]);
  const progress = useTransform(elapsed, [0, duration], [0, 1]);
  const fullyVisible = animationsOff || reducedMotion || revealed;

  useEffect(() => {
    if (paused) return;

    const playback = animate(elapsed, duration, {
      duration: Math.max(0, duration - elapsed.get()),
      ease: "linear",
      onComplete,
    });

    return () => playback.stop();
  }, [duration, elapsed, onComplete, paused]);

  return (
    <>
      <motion.figure className="quote-slide" data-reversed={reversed} style={{ opacity: paused || animationsOff ? 1 : opacity }}>
        <ProfileImage image={slide.image} reversed={reversed} elapsed={entranceElapsed} fullyVisible={fullyVisible} />
        <div className="quote-copy" lang={language}>
          <AnimatedQuote
            {...slide.translations[language]}
            elapsed={elapsed}
            fullyVisible={fullyVisible}
            animation={animation}
            blockCount={blockCount}
            revealDuration={revealDuration}
            revealEffect={revealEffect}
          />
          <motion.figcaption
            className="quote-author"
            style={fullyVisible ? { opacity: 1, y: 0 } : { opacity: authorOpacity, y: authorY }}
          >
            <span aria-hidden="true">–</span> {slide.name}
          </motion.figcaption>
        </div>
      </motion.figure>
      <motion.div className="slide-progress" aria-hidden="true" style={{ scaleX: progress }} />
    </>
  );
}
