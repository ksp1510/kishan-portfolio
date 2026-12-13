"use client";

import dynamic from "next/dynamic";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { type Gesture, tour } from "./script";
import { hasWebGL } from "./Stage";
import { primeSpeech, speak, stopSpeaking } from "./voice";

// The road is a separate download, fetched only when a visitor sets out on it.
const RoadTour = dynamic(() => import("./RoadTour"), { ssr: false });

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
  /** True while the tour runs on the 3D road rather than down the page. */
  road: boolean;
  /** The stop the guide is standing at (on the road he walks there first); null while walking. */
  arrived: number | null;
  /** Bumped on every arrival, so the bubble starts typing then. */
  arrivedCue: number;
  markArrived: (index: number) => void;
  start: () => void;
  next: () => void;
  back: () => void;
  goTo: (index: number) => void;
  end: () => void;
  /** Leave the tour and go to the contact form. */
  toContact: () => void;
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
  const [road, setRoad] = useState(false);
  const roadOn = useRef(false);
  const [arrived, setArrived] = useState<number | null>(null);
  const [arrivedCue, setArrivedCue] = useState(0);
  // Read inside click handlers, where mobile browsers allow speech to start.
  const voiceOn = useRef(voice);
  useEffect(() => {
    voiceOn.current = voice;
  }, [voice]);

  // Called only from taps and clicks (start, next, back), so speech is allowed on phones too.
  const goTo = useCallback((index: number) => {
    setStep(index);
    setCue((c) => c + 1);
    if (roadOn.current) {
      // On the road he walks to the sign first and speaks on arrival; unlock speech now, in the tap.
      setArrived(null);
      stopSpeaking();
      if (voiceOn.current) primeSpeech(tour[index].text);
      return;
    }
    setArrived(index);
    setArrivedCue((c) => c + 1);
    scrollToStop(tour[index].target);
    if (voiceOn.current) speak(tour[index].text);
  }, []);

  const markArrived = useCallback((index: number) => {
    setArrived(index);
    setArrivedCue((c) => c + 1);
    if (voiceOn.current) speak(tour[index].text);
  }, []);

  const start = useCallback(() => {
    setMinimized(false);
    // The road needs 3D and motion; otherwise the tour scrolls down the page as before.
    const useRoad = hasWebGL() && !reducedMotion();
    roadOn.current = useRoad;
    setRoad(useRoad);
    goTo(0);
  }, [goTo, setMinimized]);

  const end = useCallback(() => {
    setStep(null);
    setArrived(null);
    roadOn.current = false;
    setRoad(false);
    stopSpeaking();
  }, []);

  const toContact = useCallback(() => {
    end();
    const form = document.getElementById("contact");
    if (!form) return;
    form.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" });
    // Let the page settle under the closing road, then put the cursor in the first question.
    window.setTimeout(() => form.querySelector<HTMLElement>("input:not([tabindex='-1']), button")?.focus({ preventScroll: true }), 400);
  }, [end]);

  const next = useCallback(() => {
    if (step === null) return;
    if (step >= tour.length - 1) {
      if (roadOn.current) toContact();
      else end();
    } else goTo(step + 1);
  }, [step, goTo, end, toContact]);

  const back = useCallback(() => {
    if (step !== null && step > 0) goTo(step - 1);
  }, [step, goTo]);

  const toggleVoice = useCallback(() => {
    const on = !voice;
    voiceOn.current = on;
    setVoice(on);
    // Turning the voice on reads the current stop right away, inside this tap.
    if (on && step !== null && arrived === step) speak(tour[step].text);
    else if (on && step !== null) primeSpeech(tour[step].text);
    else stopSpeaking();
  }, [voice, setVoice, step, arrived]);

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
      road,
      arrived,
      arrivedCue,
      markArrived,
      start,
      next,
      back,
      goTo,
      end,
      toContact,
    }),
    [step, cue, heroVisible, minimized, setMinimized, voice, toggleVoice, road, arrived, arrivedCue, markArrived, start, next, back, goTo, end, toContact],
  );

  return (
    <GuideContext.Provider value={value}>
      {children}
      {road && step !== null && <RoadTour />}
    </GuideContext.Provider>
  );
}
