"use client";

import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { type Gesture, tour } from "./script";
import { speak, stopSpeaking } from "./voice";

type Guide = {
  /** Index of the current tour stop, or null when no tour is running. */
  step: number | null;
  /** Bumped on every stop so the same gesture can play twice in a row. */
  cue: number;
  gesture: Gesture;
  heroVisible: boolean;
  setHeroVisible: (visible: boolean) => void;
  minimized: boolean;
  setMinimized: (minimized: boolean) => void;
  voice: boolean;
  toggleVoice: () => void;
  start: () => void;
  next: () => void;
  back: () => void;
  end: () => void;
};

const GuideContext = createContext<Guide | null>(null);

export function useGuide() {
  const guide = useContext(GuideContext);
  if (!guide) throw new Error("useGuide must be used inside <GuideProvider>");
  return guide;
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function scrollToStop(target: string) {
  const behavior: ScrollBehavior = reducedMotion() ? "auto" : "smooth";
  if (target === "top") {
    window.scrollTo({ top: 0, behavior });
    return;
  }
  const heading = document.getElementById(target);
  // Project headings carry the id; scroll to the whole card, clear of the sticky header.
  const el = heading?.closest("article") ?? heading;
  if (!el) return;
  const header = document.querySelector("header")?.getBoundingClientRect().height ?? 0;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - header - 16, behavior });
}

/** A boolean kept in web storage, read without a hydration mismatch (false on the server). */
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function useStoredFlag(kind: "local" | "session", key: string) {
  const store = () => (kind === "local" ? localStorage : sessionStorage);
  const value = useSyncExternalStore(
    subscribe,
    () => store().getItem(key) === "1",
    () => false,
  );
  const set = useCallback(
    (next: boolean) => {
      store().setItem(key, next ? "1" : "0");
      listeners.forEach((l) => l());
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [kind, key],
  );
  return [value, set] as const;
}

export default function GuideProvider({ children }: { children: ReactNode }) {
  const [step, setStep] = useState<number | null>(null);
  const [cue, setCue] = useState(0);
  const [heroVisible, setHeroVisible] = useState(true);
  const [minimized, setMinimized] = useStoredFlag("session", "guide:minimized");
  const [voice, setVoice] = useStoredFlag("local", "guide:voice");
  // Read inside click handlers, where mobile browsers allow speech to start.
  const voiceOn = useRef(voice);
  useEffect(() => {
    voiceOn.current = voice;
  }, [voice]);

  // Called only from taps and clicks (start, next, back), so speech is allowed on phones too.
  const goTo = useCallback((index: number) => {
    setStep(index);
    setCue((c) => c + 1);
    scrollToStop(tour[index].target);
    if (voiceOn.current) speak(tour[index].text);
  }, []);

  const start = useCallback(() => {
    setMinimized(false);
    goTo(0);
  }, [goTo, setMinimized]);

  const end = useCallback(() => {
    setStep(null);
    stopSpeaking();
  }, []);

  const next = useCallback(() => {
    if (step === null) return;
    if (step >= tour.length - 1) end();
    else goTo(step + 1);
  }, [step, goTo, end]);

  const back = useCallback(() => {
    if (step !== null && step > 0) goTo(step - 1);
  }, [step, goTo]);

  const toggleVoice = useCallback(() => {
    const on = !voice;
    voiceOn.current = on;
    setVoice(on);
    // Turning the voice on reads the current stop right away, inside this tap.
    if (on && step !== null) speak(tour[step].text);
    else stopSpeaking();
  }, [voice, setVoice, step]);

  // Stop reading if the guide goes away mid-sentence.
  useEffect(() => stopSpeaking, []);

  // Escape leaves the tour from anywhere on the page.
  useEffect(() => {
    if (step === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") end();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, end]);

  const value = useMemo<Guide>(
    () => ({
      step,
      cue,
      gesture: step === null ? "idle" : tour[step].gesture,
      heroVisible,
      setHeroVisible,
      minimized,
      setMinimized,
      voice,
      toggleVoice,
      start,
      next,
      back,
      end,
    }),
    [step, cue, heroVisible, minimized, setMinimized, voice, toggleVoice, start, next, back, end],
  );

  return <GuideContext.Provider value={value}>{children}</GuideContext.Provider>;
}
