import { useEffect, useRef, useState } from "react";
import type { Gesture } from "./script";

/** What the docked guide does when the visitor reaches a section, by section id. */
const REACTIONS: Record<string, Gesture> = { projects: "look-left", experience: "look-left", contact: "wave" };
/** The visitor has to stay this long, so sections that only scroll past are left alone. */
const SETTLE_MS = 600;
/** Longer than any of these gestures: after it he is simply idle again. */
const DONE_MS = 5000;

const IDLE: { gesture: Gesture; cue: number } = { gesture: "idle", cue: 0 };

/** The gesture for the section in the middle of the screen; each section gets one per page load. */
export function useSectionGesture(active: boolean) {
  const [reaction, setReaction] = useState(IDLE);
  const seen = useRef(new Set<string>());

  useEffect(() => {
    if (!active) return;
    let inside: string | null = null;
    let settle = 0;
    let done = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (isIntersecting) inside = target.id;
          else if (inside === target.id) inside = null;
        }
        window.clearTimeout(settle);
        const id = inside;
        if (!id || seen.current.has(id)) return;
        settle = window.setTimeout(() => {
          seen.current.add(id);
          setReaction((r) => ({ gesture: REACTIONS[id], cue: r.cue + 1 }));
          window.clearTimeout(done);
          done = window.setTimeout(() => setReaction((r) => ({ ...r, gesture: "idle" })), DONE_MS);
        }, SETTLE_MS);
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    for (const id of Object.keys(REACTIONS)) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => {
      observer.disconnect();
      window.clearTimeout(settle);
      window.clearTimeout(done);
      // The stage is about to go: when it comes back it should not repeat the last gesture.
      setReaction((r) => ({ ...r, gesture: "idle" }));
    };
  }, [active]);

  return reaction;
}
