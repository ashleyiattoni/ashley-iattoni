"use client";

import { ArrowUp } from "lucide-react";
import { useLenis } from "lenis/react";
import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

/** Distance from the bottom of the page at which the button appears. */
const NEAR_BOTTOM = 600;

/** Round "back to top" button that appears once the reader reaches the end of a case study. */
export function BackToTop() {
  const lenis = useLenis();
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const { scrollHeight } = document.documentElement;
      setVisible(window.scrollY + window.innerHeight >= scrollHeight - NEAR_BOTTOM && window.scrollY > 400);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const toTop = () => {
    const main = document.getElementById("main");
    if (lenis && !reducedMotion) {
      lenis.scrollTo(0, { duration: 1.2, onComplete: () => main?.focus({ preventScroll: true }) });
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
      main?.focus({ preventScroll: true });
    }
  };

  return (
    <button
      type="button"
      onClick={toTop}
      aria-label="Back to top"
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      className={`fixed bottom-5 right-5 z-40 grid size-12 place-items-center rounded-full bg-fg text-bg shadow-[0_6px_24px_rgba(0,0,0,0.18)] transition-[opacity,translate] duration-500 ease-out-quint hover:bg-fg/85 md:bottom-8 md:right-8 md:size-14 ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      <ArrowUp aria-hidden strokeWidth={1.5} className="size-5 md:size-6" />
    </button>
  );
}
