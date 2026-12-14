"use client";

import { ArrowUpRight } from "lucide-react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useCanHover } from "@/lib/use-can-hover";

// Stiff and well damped: the pill stays glued to the cursor with just enough easing to not feel jittery.
const SPRING = { stiffness: 1400, damping: 70, mass: 0.35 };
// Gap between the fingertip and the pill. Over a link the cursor is a pointing hand whose hotspot is the
// fingertip, so the pill is centered on that point and sits just above it.
const GAP = 4;

/**
 * Small pink "View project" pill that trails the cursor inside its parent (which must be `relative`).
 * Mouse only and off for reduced motion; keyboard users get a static pill via `group-focus-visible`.
 */
export function CursorPill({ label = "View project" }: { label?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const canHover = useCanHover();
  const reducedMotion = useReducedMotion();
  const enabled = canHover && !reducedMotion;
  const [shown, setShown] = useState(false);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, SPRING);
  const y = useSpring(my, SPRING);

  useEffect(() => {
    const parent = ref.current?.parentElement;
    if (!parent || !enabled) return;
    const place = (e: PointerEvent, jump = false) => {
      const r = parent.getBoundingClientRect();
      const px = e.clientX - r.left;
      const py = e.clientY - r.top - GAP;
      if (jump) {
        x.jump(px);
        y.jump(py);
      }
      mx.set(px);
      my.set(py);
    };
    const enter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      place(e, true);
      setShown(true);
    };
    const move = (e: PointerEvent) => e.pointerType === "mouse" && place(e);
    const leave = () => setShown(false);
    parent.addEventListener("pointerenter", enter);
    parent.addEventListener("pointermove", move);
    parent.addEventListener("pointerleave", leave);
    return () => {
      parent.removeEventListener("pointerenter", enter);
      parent.removeEventListener("pointermove", move);
      parent.removeEventListener("pointerleave", leave);
    };
  }, [enabled, mx, my, x, y]);

  const pill =
    "inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-accent px-3 py-1.5 text-[13px] leading-none text-white shadow-[0_6px_20px_rgba(240,80,158,0.35)]";

  return (
    <>
      {/* Outer span tracks the fingertip; the inner one hangs centered above that point. */}
      <motion.span ref={ref} aria-hidden style={{ x, y }} className="pointer-events-none absolute left-0 top-0 z-20">
        <span
          className={`absolute bottom-0 left-0 -translate-x-1/2 origin-bottom ${pill} transition-[opacity,scale] duration-200 ease-out-quint ${
            shown ? "scale-100 opacity-100" : "scale-75 opacity-0"
          }`}
        >
          {label}
          <ArrowUpRight className="size-3.5" strokeWidth={1.75} />
        </span>
      </motion.span>
      {/* Keyboard focus: a static pill in the corner. */}
      <span
        aria-hidden
        className={`pointer-events-none absolute right-4 top-4 z-20 opacity-0 transition-opacity duration-300 group-focus-visible:opacity-100 ${pill}`}
      >
        {label}
        <ArrowUpRight className="size-3.5" strokeWidth={1.75} />
      </span>
    </>
  );
}
