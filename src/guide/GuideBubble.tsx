"use client";

import { useEffect, useState } from "react";
import { useGuide } from "./GuideProvider";
import { tour, welcome } from "./script";

const CHARS_PER_SECOND = 75;

/** Reveals text a few characters at a time, like someone talking. Click to show it all. */
function useTyped(text: string, key: number) {
  const [shown, setShown] = useState(text.length);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(text.length);
      return;
    }
    setShown(0);
    const started = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const count = Math.min(
        text.length,
        Math.floor(((now - started) / 1000) * CHARS_PER_SECOND),
      );
      setShown(count);
      if (count < text.length) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [text, key]);

  return {
    visible: text.slice(0, shown),
    done: shown >= text.length,
    finish: () => setShown(text.length),
  };
}

export default function GuideBubble({
  tail = "right",
  className = "",
}: {
  tail?: "right" | "bottom" | "none";
  className?: string;
}) {
  const {
    step,
    cue,
    start,
    next,
    back,
    end,
    voice,
    toggleVoice,
    road,
    arrived,
    arrivedCue,
  } = useGuide();
  const touring = step !== null;
  const stop = touring ? tour[step] : null;
  const walking = road && touring && arrived !== step;
  const text = stop
    ? walking
      ? `Walking to ${stop.title.toLowerCase()}…`
      : stop.text
    : welcome;
  const typed = useTyped(text, road ? arrivedCue : cue);
  const last = touring && step === tour.length - 1;

  return (
    <div
      role="region"
      aria-label="Tour guide"
      className={`relative rounded-bubble border-[1.5px] border-line bg-surface p-4 text-left shadow-block ${className}`}
    >
      {stop && (
        <div className="mb-1.5 flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-muted">
            {stop.title}, {(step ?? 0) + 1} of {tour.length}
          </p>
          <div className="flex items-center gap-1">
            <IconButton
              label={voice ? "Turn voice off" : "Turn voice on"}
              pressed={voice}
              onClick={toggleVoice}
            >
              {voice ? <SpeakerOn /> : <SpeakerOff />}
            </IconButton>
            <IconButton label="End the tour" onClick={end}>
              <Close />
            </IconButton>
          </div>
        </div>
      )}

      {!stop && (
        <p className="mb-1 font-display text-xl font-semibold leading-tight">
          Hi
        </p>
      )}

      {/* Screen readers get the whole line at once; the typing effect is visual only. */}
      <p className="sr-only" aria-live="polite">
        {text}
      </p>
      <p
        aria-hidden
        onClick={typed.finish}
        className={`min-h-[4.5rem] cursor-default text-[0.9375rem] leading-relaxed ${walking ? "text-muted" : "text-foreground"}`}
      >
        {typed.visible}
      </p>

      <div className="mt-3 flex items-center justify-end gap-2">
        {touring ? (
          <>
            {step > 0 && (
              <button type="button" onClick={back} className="btn btn-ghost">
                Back
              </button>
            )}
            <button type="button" onClick={next} className="btn">
              {last ? (road ? "Write to me" : "Finish") : "Next"}
            </button>
          </>
        ) : (
          <button type="button" onClick={start} className="btn">
            Show me around
          </button>
        )}
      </div>

      {tail !== "none" && (
        <span
          aria-hidden
          className={`absolute h-3 w-3 rotate-45 border-line bg-surface ${
            tail === "right"
              ? "-right-[8px] bottom-8 hidden border-r-[1.5px] border-t-[1.5px] sm:block"
              : "-bottom-[8px] left-1/2 -translate-x-1/2 border-b-[1.5px] border-r-[1.5px]"
          }`}
        />
      )}
    </div>
  );
}

function IconButton({
  label,
  pressed,
  onClick,
  children,
}: {
  label: string;
  pressed?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      onClick={onClick}
      className="grid h-11 w-11 place-items-center rounded-paper text-muted transition-colors duration-200 hover:bg-accent-soft hover:text-foreground"
    >
      {children}
    </button>
  );
}

const iconProps = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

function SpeakerOn() {
  return (
    <svg {...iconProps} aria-hidden>
      <path d="M11 5 6 9H2v6h4l5 4V5z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />
    </svg>
  );
}

function SpeakerOff() {
  return (
    <svg {...iconProps} aria-hidden>
      <path d="M11 5 6 9H2v6h4l5 4V5z" />
      <path d="m22 9-6 6M16 9l6 6" />
    </svg>
  );
}

export function Close() {
  return (
    <svg {...iconProps} aria-hidden>
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}
