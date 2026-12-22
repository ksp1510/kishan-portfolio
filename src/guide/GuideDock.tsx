"use client";

import { Close } from "./GuideBubble";
import GuideBubble from "./GuideBubble";
import { useGuide } from "./GuideProvider";
import Stage from "./Stage";
import { useSectionGesture } from "./useSectionGesture";

/** The avatar that follows the visitor down the page once the hero is out of view. */
export default function GuideDock() {
  const { heroVisible, step, gesture, cue, minimized, setMinimized, start, end, road } = useGuide();
  const touring = step !== null;
  const shown = !heroVisible && !road;
  const section = useSectionGesture(shown && !touring && !minimized);

  if (minimized && !touring) {
    return (
      <button
        type="button"
        onClick={() => setMinimized(false)}
        className={`btn btn-ghost fixed bottom-4 right-4 z-30 text-sm transition-[opacity,translate] duration-200 ${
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
      className={`fixed bottom-4 right-4 z-30 flex flex-col items-end gap-3 transition-[opacity,translate] duration-[260ms] ease-[cubic-bezier(.2,.8,.2,1)] sm:flex-row sm:items-end ${
        shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-8 opacity-0"
      }`}
    >
      {touring && <GuideBubble className="w-[min(22rem,calc(100vw-2rem))]" tail="right" />}

      <div className="relative">
        <div className="h-36 w-28 overflow-hidden rounded-bubble border-[1.5px] border-line bg-surface shadow-block sm:h-48 sm:w-40">
          {shown && <Stage framing="bust" gesture={touring ? gesture : section.gesture} cue={touring ? cue : section.cue} facing={touring ? -0.35 : 0} />}
        </div>

        {!touring && (
          <button
            type="button"
            onClick={start}
            className="btn absolute -bottom-3 left-1/2 min-h-9 -translate-x-1/2 whitespace-nowrap px-3 py-1 text-xs"
          >
            Take the tour
          </button>
        )}
        <button
          type="button"
          aria-label={touring ? "End the tour" : "Hide the guide"}
          title={touring ? "End the tour" : "Hide the guide"}
          onClick={() => (touring ? end() : setMinimized(true))}
          className="absolute -right-3 -top-3 grid h-9 w-9 place-items-center rounded-full border-[1.5px] border-line bg-surface text-muted hover:text-foreground"
        >
          <Close />
        </button>
      </div>
    </aside>
  );
}
