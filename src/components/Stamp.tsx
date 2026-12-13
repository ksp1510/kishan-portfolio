"use client";

import { useEffect, useRef } from "react";

/**
 * A rubber stamp on a real-use entry. It is rendered in place, so the page reads the same
 * without JavaScript or with reduced motion; when it can, it lands the first time it comes
 * into view, once per visit.
 */
export default function Stamp({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    el.dataset.stamp = "waiting";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.dataset.stamp = "landing";
        observer.disconnect();
      },
      { threshold: 0.6 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      delete el.dataset.stamp;
    };
  }, []);

  return (
    <span ref={ref} className="stamp">
      {children}
    </span>
  );
}
