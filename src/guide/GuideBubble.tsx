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
      const count = Math.min(text.length, Math.floor(((now - started) / 1000) * CHARS_PER_SECOND));
      setShown(count);
      if (count < text.length) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [text, key]);

  return { visible: text.slice(0, shown), done: shown >= text.length, finish: () => setShown(text.length) };
}

const buttonBase = "rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export default function GuideBubble({ tail = "right", className = "" }: { tail?: "right" | "bottom"; className?: string }) {
  const { step, cue, start, next, back, end, voice, toggleVoice } = useGuide();
  const touring = step !== null;
  const stop = touring ? tour[step] : null;
  const text = stop ? stop.text : welcome;
  const typed = useTyped(text, cue);
  const last = touring && step === tour.length - 1;

  return (
    <div
      role="region"
      aria-label="Tour guide"
      className={`relative rounded-2xl border border-border bg-surface p-4 text-left shadow-xl shadow-black/10 ${className}`}
    >
      {stop && (
        <div className="mb-1.5 flex items-center justify-between gap-3">
          <p className="font-mono text-xs text-accent">
            {stop.title} · {(step ?? 0) + 1}/{tour.length}
          </p>
          <div className="flex items-center gap-1">
            <IconButton label={voice ? "Turn voice off" : "Turn voice on"} pressed={voice} onClick={toggleVoice}>
              {voice ? <SpeakerOn /> : <SpeakerOff />}
            </IconButton>
            <IconButton label="End the tour" onClick={end}>
              <Close />
            </IconButton>
          </div>
        </div>
      )}

      {/* Screen readers get the whole line at once; the typing effect is visual only. */}
      <p className="sr-only" aria-live="polite">
        {text}
      </p>
      <p
        aria-hidden
        onClick={typed.finish}
        className="min-h-[4.5rem] cursor-default text-[15px] leading-relaxed text-foreground"
      >
        {typed.visible}
        {!typed.done && <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 animate-pulse bg-accent" />}
      </p>

      <div className="mt-3 flex items-center justify-end gap-2">
        {touring ? (
          <>
            {step > 0 && (
              <button type="button" onClick={back} className={`${buttonBase} text-muted hover:bg-border/60 hover:text-foreground`}>
                Back
              </button>
            )}
            <button type="button" onClick={next} className={`${buttonBase} bg-accent text-background hover:opacity-90`}>
              {last ? "Finish" : "Next"}
            </button>
          </>
        ) : (
          <button type="button" onClick={start} className={`${buttonBase} bg-accent text-background hover:opacity-90`}>
            Show me around
          </button>
        )}
      </div>

      <span
        aria-hidden
        className={`absolute h-3 w-3 rotate-45 border-border bg-surface ${
          tail === "right" ? "-right-[7px] bottom-8 hidden border-r border-t sm:block" : "-bottom-[7px] left-1/2 -translate-x-1/2 border-b border-r"
        }`}
      />
    </div>
  );
}

function IconButton({ label, pressed, onClick, children }: { label: string; pressed?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      onClick={onClick}
      className="grid h-7 w-7 place-items-center rounded-md text-muted hover:bg-border/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent"
    >
      {children}
    </button>
  );
}

const iconProps = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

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
