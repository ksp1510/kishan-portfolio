"use client";

import { useEffect, useRef } from "react";
import GuideBubble from "./GuideBubble";
import { useGuide } from "./GuideProvider";
import Stage from "./Stage";

/** The full-size avatar in the hero. Once it scrolls out of view, the docked guide takes over. */
export default function HeroGuide() {
  const { heroVisible, setHeroVisible, step, gesture, cue } = useGuide();
  const slot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = slot.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setHeroVisible(entry.intersectionRatio >= 0.4), {
      threshold: [0, 0.4, 1],
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [setHeroVisible]);

  // Before the tour starts, greet the visitor once.
  const heroGesture = step === null ? "greet" : gesture;
  const showBubble = step === null || step === 0;

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col items-center lg:w-[360px]">
      <div className={`w-full transition-opacity duration-300 ${showBubble && heroVisible ? "opacity-100" : "pointer-events-none opacity-0"}`}>
        <GuideBubble tail="bottom" />
      </div>
      <div ref={slot} className="relative -mt-2 h-[360px] w-[280px] sm:h-[420px] sm:w-[320px]">
        <div aria-hidden className="absolute inset-x-6 bottom-6 top-16 rounded-full bg-accent-soft/60 blur-3xl" />
        <div className="relative h-full w-full">
          {heroVisible && <Stage framing="full" gesture={heroGesture} cue={step === null ? 0 : cue} />}
        </div>
      </div>
    </div>
  );
}
