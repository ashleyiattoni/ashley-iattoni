"use client";

import { ReactLenis, useLenis } from "lenis/react";
import { useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";

/** Start each new page at the top (Lenis keeps its own scroll position across client navigations). */
function ResetOnNavigate() {
  const lenis = useLenis();
  const pathname = usePathname();
  useEffect(() => {
    if (!lenis || window.location.hash) return;
    lenis.scrollTo(0, { immediate: true, force: true });
  }, [lenis, pathname]);
  return null;
}

/**
 * Inertial smooth scrolling for mouse wheels and trackpads (touch keeps native scrolling).
 * Skipped entirely for people who prefer reduced motion.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion();
  if (reducedMotion) return <>{children}</>;
  return (
    <ReactLenis root options={{ lerp: 0.1, anchors: true }}>
      <ResetOnNavigate />
      {children}
    </ReactLenis>
  );
}
