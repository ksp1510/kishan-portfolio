"use client";

import { Close } from "./GuideBubble";
import GuideBubble from "./GuideBubble";
import { useGuide } from "./GuideProvider";
import Stage from "./Stage";

/** The avatar that follows the visitor down the page once the hero is out of view. */
export default function GuideDock() {
  const { heroVisible, step, gesture, cue, minimized, setMinimized, start, end } = useGuide();
  const touring = step !== null;
  const shown = !heroVisible;

  if (minimized && !touring) {
    return (
      <button
        type="button"
        onClick={() => setMinimized(false)}
        className={`fixed bottom-4 right-4 z-30 rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium shadow-lg transition-all duration-300 hover:border-accent ${
          shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
        }`}
      >
        Show guide
      </button>
    );
  }

  return (
    <aside
      aria-label="Portfolio guide"
      className={`fixed bottom-4 right-4 z-30 flex flex-col items-end gap-3 transition-all duration-500 ease-out sm:flex-row sm:items-end ${
        shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-8 opacity-0"
      }`}
    >
      {touring && <GuideBubble className="w-[min(22rem,calc(100vw-2rem))]" tail="right" />}

      <div className="relative">
        <div className="h-36 w-28 overflow-hidden rounded-2xl border border-border bg-gradient-to-b from-accent-soft/70 to-surface shadow-xl shadow-black/10 sm:h-48 sm:w-40">
          {shown && <Stage framing="bust" gesture={gesture} cue={cue} facing={touring ? -0.35 : 0} />}
        </div>

        {!touring && (
          <button
            type="button"
            onClick={start}
            className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-accent px-3 py-1 text-xs font-medium text-background shadow-md hover:opacity-90"
          >
            Take the tour
          </button>
        )}
        <button
          type="button"
          aria-label={touring ? "End the tour" : "Hide the guide"}
          title={touring ? "End the tour" : "Hide the guide"}
          onClick={() => (touring ? end() : setMinimized(true))}
          className="absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full border border-border bg-surface text-muted shadow hover:text-foreground"
        >
          <Close />
        </button>
      </div>
    </aside>
  );
}
