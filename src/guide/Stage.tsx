"use client";

import dynamic from "next/dynamic";

// WebGL only runs in the browser, so the 3D scene is never server-rendered.
const Stage = dynamic(() => import("./AvatarStage"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse rounded-2xl bg-border/40" />,
});

export default Stage;
