"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode, useSyncExternalStore } from "react";
import type { StageProps } from "./AvatarStage";

// WebGL only runs in the browser, so the 3D scene is never server-rendered.
const AvatarStage = dynamic(() => import("./AvatarStage"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse rounded-bubble bg-border/60" />,
});

let webgl: boolean | null = null;
export function hasWebGL() {
  if (webgl === null) {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
      webgl = Boolean(gl);
      gl?.getExtension("WEBGL_lose_context")?.loseContext(); // a probe only: give the context back
    } catch {
      webgl = false;
    }
  }
  return webgl;
}
const noop = () => () => {};

/** Keeps a failing 3D scene from taking the whole page down with it. */
export class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** The avatar, or nothing when this browser cannot draw it: the page reads the same without it. */
export default function Stage(props: StageProps) {
  const canDraw = useSyncExternalStore(noop, hasWebGL, () => false);
  if (!canDraw) return null;
  return (
    <SceneBoundary>
      <AvatarStage {...props} />
    </SceneBoundary>
  );
}
