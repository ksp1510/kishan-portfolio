"use client";

import dynamic from "next/dynamic";

// WebGL only runs in the browser, so the 3D scene is never server-rendered.
const Avatar3D = dynamic(() => import("./Avatar3D"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse rounded-2xl bg-border/40" />,
});

export default function HeroAvatar() {
  return (
    <div className="relative mx-auto h-[380px] w-[290px] sm:h-[460px] sm:w-[340px]">
      <div aria-hidden className="absolute inset-x-6 bottom-6 top-16 rounded-full bg-accent-soft/60 blur-3xl" />
      <div className="relative h-full w-full">
        <Avatar3D />
      </div>
    </div>
  );
}
