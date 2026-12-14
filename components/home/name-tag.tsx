"use client";

import Image from "next/image";
import { ArrowUpRight, Check, RotateCcw } from "lucide-react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { site } from "@/content/site";
import { useCanHover } from "@/lib/use-can-hover";
import { useCopy } from "@/lib/use-copy";

/*
 * Retractable badge reel. The tag hangs from a reel on a cord; dragging pulls the cord out, letting go
 * reels it back in with a springy overshoot, and the tag swings with the cord's angle and its own
 * momentum. Clicking (or Enter) flips it to a contact card on the back.
 *
 * Geometry: everything is positioned relative to the reel's centre. The tag's transform origin is the
 * top-centre slot, so the slot sits exactly at (x, CORD + y) and the cord is a straight, taut line to it,
 * which is how a spring-loaded reel behaves.
 */

// Damping ratio ~0.6: a lively bounce on release that overshoots ~10%, not a yo-yo.
const RETRACT = { type: "spring", stiffness: 260, damping: 19, mass: 0.9 } as const;
const SWING = { stiffness: 160, damping: 9, mass: 0.6 };
const FLIP = { type: "spring", stiffness: 180, damping: 20 } as const;
// Depth tilt: soft enough to keep wobbling in 3D for a moment after release, then settle flat.
const TILT = { stiffness: 170, damping: 12, mass: 0.7 };
const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
/** Pointer travel (px) below which a press counts as a click rather than a drag. */
const CLICK_SLOP = 5;

const MD_QUERY = "(min-width: 768px)";
function useIsMd() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(MD_QUERY);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(MD_QUERY).matches,
    () => true,
  );
}

/** Deterministic barcode bars (widths 1–3) from a string, so server and client render the same thing. */
function bars(seed: string) {
  return Array.from(seed.repeat(3)).map((ch, i) => ((ch.charCodeAt(0) * (i + 7)) % 3) + 1);
}

/** Distance from the top of the hero to the centre of the reel (strap + half the housing). */
export const REEL_Y = { sm: 28, md: 36 };

type Layout = { left: number; cord: number };

/**
 * Places the tag in the open space to the right of the headline (horizontally centred in it) and picks
 * the cord length so the tag's centre lines up with the middle of the headline's 2nd and 3rd lines.
 * Re-measures whenever the headline rewraps or the hero resizes.
 */
export function useTagLayout(anchor: RefObject<HTMLElement | null>, wrap: RefObject<HTMLElement | null>, reelY: number) {
  const [layout, setLayout] = useState<Layout | null>(null);

  useEffect(() => {
    const h1 = anchor.current;
    const tag = wrap.current;
    const container = tag?.offsetParent as HTMLElement | null;
    const box = h1?.offsetParent as HTMLElement | null;
    if (!h1 || !tag || !container || !box) return;

    const measure = () => {
      // offsetLeft/Top ignore transforms, so the headline's entrance animation doesn't skew this.
      const h1Left = box.offsetLeft + h1.offsetLeft;
      const h1Top = box.offsetTop + h1.offsetTop;
      const hr = h1.getBoundingClientRect();

      // Actual line boxes of the (balanced) headline: one rect per line once merged by top.
      const range = document.createRange();
      range.selectNodeContents(h1);
      const lines: { top: number; bottom: number; right: number }[] = [];
      for (const r of Array.from(range.getClientRects())) {
        const line = lines.find((l) => Math.abs(l.top - r.top) < r.height / 2);
        if (line) {
          line.right = Math.max(line.right, r.right);
          line.bottom = Math.max(line.bottom, r.bottom);
        } else lines.push({ top: r.top, bottom: r.bottom, right: r.right });
      }
      if (!lines.length) return;
      lines.sort((a, b) => a.top - b.top);

      const textRight = Math.max(...lines.map((l) => l.right)) - hr.left + h1Left;
      const contentRight = container.clientWidth - parseFloat(getComputedStyle(container).paddingRight);
      const tagW = tag.offsetWidth;
      const left = Math.min((textRight + contentRight) / 2 - tagW / 2, contentRight - tagW);

      const [a, b] = lines.length >= 3 ? [lines[1], lines[2]] : [lines[0], lines[lines.length - 1]];
      const midY = (a.top + b.bottom) / 2 - hr.top + h1Top;
      const tagH = (tagW * 326) / 228;
      const cord = Math.max(30, Math.round(midY - reelY - tagH / 2));

      setLayout((prev) => (prev && Math.abs(prev.left - left) < 1 && prev.cord === cord ? prev : { left, cord }));
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(h1);
    ro.observe(container);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [anchor, wrap, reelY]);

  return layout;
}

export function NameTag({
  bounds,
  anchor,
}: {
  bounds: RefObject<HTMLElement | null>;
  /** The headline; the tag lines up with it. */
  anchor: RefObject<HTMLElement | null>;
}) {
  const reducedMotion = useReducedMotion();
  const canHover = useCanHover();
  const isMd = useIsMd();
  const wrapRef = useRef<HTMLDivElement>(null);
  const layout = useTagLayout(anchor, wrapRef, isMd ? REEL_Y.md : REEL_Y.sm);
  const cord = layout?.cord ?? (isMd ? 84 : 44); // resting cord length below the reel

  // The cord length also lives in a motion value so every derived transform follows a re-layout.
  const cordMV = useMotionValue(cord);
  useEffect(() => cordMV.set(cord), [cord, cordMV]);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const vx = useVelocity(x);
  // The tag can't ride up past the reel housing: on a hard snap-back it bumps the reel and stops.
  const minY = -(cord - 26);
  const shownY = useTransform<number, number>([y, cordMV], ([v, c]) => Math.max(v, -(c - 26)));

  // Hang along the cord, plus a lag-swing from horizontal speed; the spring adds the wobble on release.
  const lean = useTransform<number, number>([x, shownY, vx, cordMV], ([dx, dy, v, c]) => {
    // Angle of the cord from vertical; the denominator is kept positive so it never flips round.
    const along = (-Math.atan2(dx, Math.max(c + dy, 24)) * 180) / Math.PI;
    const swing = Math.max(-16, Math.min(16, v / 90));
    return reducedMotion ? 0 : Math.max(-40, Math.min(40, along * 0.85 + swing));
  });
  const rotate = useSpring(lean, SWING);

  // ── Depth (CSS 3D) ──
  // Fast sideways motion twists the card (rotateY); pulling down / snapping up leans it (rotateX).
  // Hovering adds a gentle tilt away from the cursor, like pressing on a card. hx/hy are -1…1.
  const vy = useVelocity(y);
  const hx = useMotionValue(0);
  const hy = useMotionValue(0);
  const twist = useSpring(
    useTransform<number, number>([vx, hx], ([v, h]) => (reducedMotion ? 0 : clamp(v / 70, 28) + h * 9)),
    TILT,
  );
  const tip = useSpring(
    useTransform<number, number>([vy, hy], ([v, h]) => (reducedMotion ? 0 : clamp(-v / 80, 20) - h * 9)),
    TILT,
  );
  // Light slides across the card as it tilts; invisible when it hangs still.
  const glarePos = useTransform<number, string>([twist, tip], ([t, l]) => `${50 - t * 2.4}% ${50 + l * 2.4}%`);
  const glareOpacity = useTransform<number, number>([twist, tip], ([t, l]) => Math.min(1, (Math.abs(t) + Math.abs(l)) / 12));
  // The side turning away from the viewer darkens slightly.
  const shadeLeft = useTransform(twist, (t) => (Math.max(0, -t) / 28) * 0.55);
  const shadeRight = useTransform(twist, (t) => (Math.max(0, t) / 28) * 0.55);
  // Drop shadow lifts and drifts as the card tips off the page.
  const shadowX = useTransform(twist, (t) => -t * 0.7);
  const shadowY = useTransform(tip, (l) => 14 + Math.abs(l) * 0.5);
  const shadowScale = useTransform<number, number>([twist, tip], ([t, l]) => 1 - (Math.abs(t) + Math.abs(l)) / 260);

  // Cord end = the tag's slot. The reel's spokes turn as cord pays out, like a real spool.
  const endY = useTransform<number, number>([shownY, cordMV], ([v, c]) => c + v);
  const spool = useTransform<number, number>([x, shownY, cordMV], ([dx, dy, c]) => Math.hypot(dx, c + dy) * 2.2);

  const [flipped, setFlipped] = useState(false);
  const [touched, setTouched] = useState(false);
  const turn = useMotionValue(0);
  // Mid-flip the card is edge-on, so its shadow narrows with it.
  const shadowScaleX = useTransform<number, number>([turn, shadowScale], ([deg, sc]) =>
    sc * Math.max(0.12, Math.abs(Math.cos((deg * Math.PI) / 180))),
  );
  useEffect(() => {
    const c = animate(turn, flipped ? 180 : 0, reducedMotion ? { duration: 0 } : FLIP);
    return () => c.stop();
  }, [flipped, reducedMotion, turn]);

  // Drop in once, after the first measurement: the tag unreels from the spool.
  const placed = layout !== null;
  const dropped = useRef(false);
  useEffect(() => {
    if (!placed || dropped.current || reducedMotion) return;
    dropped.current = true;
    y.set(-cordMV.get() - 60);
    animate(y, 0, { ...RETRACT, delay: 0.4 });
  }, [placed, reducedMotion, y, cordMV]);

  const dragged = useRef(false);
  const retract = () => {
    const opts = reducedMotion ? { duration: 0.2 } : RETRACT;
    animate(x, 0, opts);
    animate(y, 0, opts);
  };

  // Pointer drag. Window listeners (not pointer capture) so a plain click still reaches the
  // buttons and links inside the tag; it only becomes a drag after CLICK_SLOP px of travel.
  const tagRef = useRef<HTMLDivElement>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    dragged.current = false;
    x.stop();
    y.stop();
    const start = { px: e.clientX, py: e.clientY, x: x.get(), y: y.get() };
    // Limits keep the whole tag inside the hero; past them it stretches a little (rubber band).
    const b = bounds.current?.getBoundingClientRect();
    const r = tagRef.current?.getBoundingClientRect();
    const lim =
      b && r
        ? { minX: start.x + b.left - r.left, maxX: start.x + b.right - r.right, maxY: start.y + b.bottom - r.bottom }
        : { minX: -Infinity, maxX: Infinity, maxY: Infinity };
    const soft = (v: number, lo: number, hi: number) => (v < lo ? lo + (v - lo) * 0.15 : v > hi ? hi + (v - hi) * 0.15 : v);

    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - start.px;
      const dy = ev.clientY - start.py;
      if (!dragged.current) {
        if (Math.hypot(dx, dy) < CLICK_SLOP) return;
        dragged.current = true;
        setTouched(true);
        setGrabbing(true);
        hx.set(0);
        hy.set(0);
      }
      x.set(soft(start.x + dx, lim.minX, lim.maxX));
      y.set(soft(start.y + dy, minY, lim.maxY));
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      setGrabbing(false);
      if (dragged.current) retract();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };
  const [grabbing, setGrabbing] = useState(false);

  const flip = () => {
    setTouched(true);
    setFlipped((f) => !f);
  };

  // Keyboard: arrows give the tag a tug and let it reel back in.
  const tug = (dx: number, dy: number) => {
    setTouched(true);
    x.set(x.get() + dx);
    y.set(y.get() + dy);
    retract();
  };

  const { copied, copy } = useCopy();

  return (
    // Width comes from --tag-w, set on the hero so the headline can wrap clear of the tag.
    // Hidden until measured so it never flashes in the wrong spot.
    <div
      ref={wrapRef}
      style={{ left: layout?.left ?? undefined, visibility: placed ? "visible" : "hidden" }}
      className="pointer-events-none absolute right-[clamp(20px,4vw,64px)] top-0 z-20 w-[var(--tag-w)] [--tag-h:calc(var(--tag-w)*326/228)]"
    >
      {/* Reel housing, strapped to the top edge of the hero. */}
      <div aria-hidden className="absolute left-1/2 top-0 z-10 -translate-x-1/2">
        <div className="mx-auto h-3 w-2.5 rounded-b-sm bg-gradient-to-r from-[#9a9a9a] via-[#e6e6e6] to-[#8a8a8a] md:h-4 md:w-3" />
        <div className="relative grid size-8 place-items-center rounded-full bg-gradient-to-br from-[#3a3a3a] to-[#111] shadow-[0_4px_10px_rgba(0,0,0,0.25),inset_0_1px_1px_rgba(255,255,255,0.25)] md:size-10">
          <motion.div
            style={{ rotate: spool }}
            className="size-5 rounded-full border border-white/25 bg-[conic-gradient(from_0deg,#2a2a2a_0_25%,#444_0_50%,#2a2a2a_0_75%,#444_0)] md:size-6"
          />
          <div className="absolute size-1.5 rounded-full bg-accent shadow-[0_0_6px_rgba(240,80,158,0.8)]" />
        </div>
      </div>

      {/* Cord: origin is the reel centre. */}
      <div className="absolute left-1/2 top-[28px] md:top-[36px]">
        <svg aria-hidden className="absolute left-0 top-0 overflow-visible" width="1" height="1">
          <motion.line x1={0} y1={0} x2={x} y2={endY} stroke="#1f1f1f" strokeWidth={1.6} strokeLinecap="round" />
        </svg>

        <motion.div
          ref={tagRef}
          onPointerDown={onPointerDown}
          onPointerMove={(e) => {
            if (e.pointerType !== "mouse" || grabbing || !canHover) return;
            const r = e.currentTarget.getBoundingClientRect();
            hx.set(clamp(((e.clientX - r.left) / r.width) * 2 - 1, 1));
            hy.set(clamp(((e.clientY - r.top) / r.height) * 2 - 1, 1));
          }}
          onPointerLeave={() => {
            hx.set(0);
            hy.set(0);
          }}
          onClickCapture={(e) => {
            // A drag that ends over a link or button must not trigger it.
            if (dragged.current) {
              e.preventDefault();
              e.stopPropagation();
              dragged.current = false;
            }
          }}
          style={{ x, y: shownY, rotate, top: cordMV, touchAction: "none" }}
          className={`pointer-events-auto absolute left-0 z-20 -translate-x-1/2 origin-top select-none ${grabbing ? "cursor-grabbing" : "cursor-grab"}`}
        >
          <div className="relative w-[var(--tag-w)] [perspective:900px]">
            {/* Drop shadow: flat on the page, drifting with the tilt. */}
            <motion.div
              aria-hidden
              style={{ x: shadowX, y: shadowY, scaleX: shadowScaleX, scaleY: shadowScale }}
              className="absolute inset-[4%_6%_0] rounded-[14px] bg-black/25 blur-[16px]"
            />
            {/* Metal clip through the slot. */}
            <div
              aria-hidden
              className="absolute left-1/2 top-[-6px] z-10 h-[18px] w-[14px] -translate-x-1/2 rounded-[4px] bg-gradient-to-r from-[#8d8d8d] via-[#f2f2f2] to-[#7d7d7d] shadow-[0_1px_2px_rgba(0,0,0,0.3)] md:h-[22px] md:w-[16px]"
            />
            <motion.div style={{ rotateX: tip, rotateY: twist }} className="relative [transform-style:preserve-3d]">
            <motion.div style={{ rotateY: turn }} className="relative aspect-[228/326] [transform-style:preserve-3d]">
              {/* Card stock: thin slabs behind the front face give the card a visible edge when it turns. */}
              {[0.6, 1.4, 2.2, 3, 3.8, 4.6].map((z) => (
                <span
                  key={z}
                  aria-hidden
                  className="absolute inset-0 rounded-[12px] bg-[#d9d6cc]"
                  style={{ transform: `translateZ(-${z}px)` }}
                />
              ))}
              {/* ── Front: printed label ── */}
              <button
                type="button"
                onClick={flip}
                onKeyDown={(e) => {
                  const step = 36;
                  const moves: Record<string, [number, number]> = {
                    ArrowLeft: [-step, 0],
                    ArrowRight: [step, 0],
                    ArrowDown: [0, step],
                    ArrowUp: [0, -step / 2],
                  };
                  const m = moves[e.key];
                  if (m) {
                    e.preventDefault();
                    tug(...m);
                  }
                }}
                inert={flipped}
                aria-label="Name tag for Ashley Iattoni, Product Designer & Aspiring PM, Berkeley, CA. Press to flip. Arrow keys give it a tug."
                className="tag-face absolute inset-0 flex flex-col items-center rounded-[12px] px-[8%] pb-[7%] pt-[13%] text-center text-[#151515] outline-offset-4 [backface-visibility:hidden] [container-type:inline-size]"
              >
                <TagSlot />
                <span className="block text-[11.5cqw] font-extrabold leading-[0.95] tracking-[-0.03em]">Ashley Iattoni</span>
                <span className="relative mt-[6%] block w-[82%] flex-1 overflow-hidden">
                  <Image
                    src="/images/home/nametag-portrait.png"
                    alt=""
                    fill
                    unoptimized // a 6KB 1-bit PNG: re-encoding to lossy formats would smear the dots
                    draggable={false}
                    className="object-cover object-top mix-blend-multiply"
                    priority
                  />
                </span>
                <span className="mt-[6%] block text-balance text-[9cqw] font-extrabold leading-[0.98] tracking-[-0.03em]">
                  Product Designer &amp; Aspiring PM
                </span>
                <span className="mt-[3.5%] block text-[4.4cqw] uppercase tracking-[0.18em] text-[#151515]/75">Berkeley, CA</span>
                <TagLight pos={glarePos} opacity={glareOpacity} shadeLeft={shadeLeft} shadeRight={shadeRight} />
              </button>

              {/* ── Back: contact card ── */}
              <div
                inert={!flipped}
                aria-hidden={!flipped}
                onClick={(e) => {
                  if (!(e.target as HTMLElement).closest("a,button")) flip();
                }}
                className="tag-face absolute inset-0 flex flex-col rounded-[12px] px-[9%] pb-[7%] pt-[15%] text-[#151515] [backface-visibility:hidden] [container-type:inline-size] [transform:translateZ(-5.2px)_rotateY(180deg)]"
              >
                <TagSlot />
                <button
                  type="button"
                  onClick={flip}
                  aria-label="Flip the name tag back"
                  className="absolute right-[5%] top-[5%] grid size-[12cqw] place-items-center rounded-full transition-colors hover:bg-black/5 hover:text-accent-ink"
                >
                  <RotateCcw aria-hidden className="size-[55%]" strokeWidth={1.75} />
                </button>
                <p className="text-[9.5cqw] font-extrabold leading-none tracking-[-0.02em]">UC Berkeley</p>
                <p className="mt-[3%] text-[5.4cqw] leading-snug text-[#151515]/80">Cognitive Science + Data Science</p>
                <div className="my-[7%] border-t border-dashed border-[#151515]/30" />
                <ul className="space-y-[4%] text-[5.6cqw]">
                  <li>
                    <button
                      type="button"
                      onClick={() => copy(site.email)}
                      className="inline-flex items-center gap-[3cqw] text-left transition-colors hover:text-accent-ink"
                      aria-label={`Copy email address ${site.email}`}
                    >
                      {copied ? (
                        <>
                          Copied <Check aria-hidden className="size-[5cqw]" />
                        </>
                      ) : (
                        <span className="break-all">{site.email}</span>
                      )}
                    </button>
                    <span role="status" className="sr-only">
                      {copied ? "Email address copied" : ""}
                    </span>
                  </li>
                  {[
                    { label: "LinkedIn", href: site.linkedin },
                    { label: "Résumé", href: site.resume },
                  ].map((l) => (
                    <li key={l.label}>
                      <a
                        href={l.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-[1.5cqw] transition-colors hover:text-accent-ink"
                      >
                        {l.label}
                        <ArrowUpRight aria-hidden className="size-[5cqw]" strokeWidth={1.75} />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
                <div aria-hidden className="mt-auto flex h-[13%] items-stretch gap-[1.2cqw]">
                  {bars("ASHLEYIATTONI").map((w, i) => (
                    <span key={i} className="bg-[#151515]" style={{ width: `${w * 0.55}cqw` }} />
                  ))}
                </div>
                {/* Mirrored: on the back, the edge turning away is the opposite one. */}
                <TagLight pos={glarePos} opacity={glareOpacity} shadeLeft={shadeRight} shadeRight={shadeLeft} />
              </div>
            </motion.div>
            </motion.div>
          </div>
        </motion.div>

        {/* Hint, under the resting tag; fades once someone has played with it. */}
        <p
          aria-hidden
          className={`absolute left-0 w-max -translate-x-1/2 text-[12px] text-muted transition-opacity duration-500 ${
            touched ? "opacity-0" : "opacity-100"
          }`}
          style={{ top: `calc(${cord}px + var(--tag-h) + 14px)` }}
        >
          {canHover ? "Drag the tag · click to flip" : "Pull the tag · tap to flip"}
        </p>
      </div>
    </div>
  );
}

/** Glare band and edge shading on a face, driven by the card's tilt. */
function TagLight({
  pos,
  opacity,
  shadeLeft,
  shadeRight,
}: {
  pos: MotionValue<string>;
  opacity: MotionValue<number>;
  shadeLeft: MotionValue<number>;
  shadeRight: MotionValue<number>;
}) {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[12px]">
      <motion.span style={{ backgroundPosition: pos, opacity }} className="tag-glare absolute inset-0" />
      <motion.span
        style={{ opacity: shadeLeft }}
        className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/10 to-transparent"
      />
      <motion.span
        style={{ opacity: shadeRight }}
        className="absolute inset-0 bg-gradient-to-l from-black/60 via-black/10 to-transparent"
      />
    </span>
  );
}

/** The punched slot at the top of the card, under the clip. */
function TagSlot() {
  return (
    <span
      aria-hidden
      className="absolute left-1/2 top-[4.5%] h-[3.2%] w-[22%] -translate-x-1/2 rounded-full bg-[#d9d9d4] shadow-[inset_0_1px_2px_rgba(0,0,0,0.35)]"
    />
  );
}
