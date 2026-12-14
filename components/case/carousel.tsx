"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ZoomableImage } from "./zoomable-image";

export type Slide = { src: string; width: number; height: number; alt: string; label?: string };

type Props = {
  slides: Slide[];
  /** Accessible name for the carousel, e.g. "ChessBlitz app screens". */
  label: string;
  /** Background behind each slide. */
  backdrop?: string;
  /** Height of every slide; images are contained inside it. */
  height?: "sm" | "md" | "lg";
  /** Slide width relative to the track (smaller shows more slides at once). */
  slideWidth?: "narrow" | "medium" | "wide";
};

const HEIGHTS = { sm: "h-[280px] md:h-[320px]", md: "h-[340px] md:h-[420px]", lg: "h-[380px] md:h-[520px]" };
const WIDTHS = { narrow: "basis-[62%] sm:basis-[40%] lg:basis-[30%]", medium: "basis-[82%] md:basis-[48%]", wide: "basis-[90%] md:basis-[72%]" };

/** Scroll-snap carousel with prev/next buttons, a counter, and click-to-enlarge slides. */
export function Carousel({ slides, label, backdrop = "#f0f0f0", height = "md", slideWidth = "medium" }: Props) {
  const track = useRef<HTMLUListElement>(null);
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [atEnd, setAtEnd] = useState(false);

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const items = Array.from(el.children) as HTMLElement[];
    const left = el.scrollLeft;
    let best = 0;
    items.forEach((item, i) => {
      if (Math.abs(item.offsetLeft - el.offsetLeft - left) < Math.abs(items[best].offsetLeft - el.offsetLeft - left)) best = i;
    });
    const end = left + el.clientWidth >= el.scrollWidth - 4;
    setAtEnd(end);
    setIndex(end ? items.length - 1 : best);
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  // Steps from the actual scroll position, not the counter: at the end the counter shows the last slide,
  // but several slides are visible, so "previous" must go to the slide before the leftmost visible one.
  const go = (dir: -1 | 1) => {
    const el = track.current;
    if (!el) return;
    const left = el.scrollLeft;
    const starts = (Array.from(el.children) as HTMLElement[]).map((item) => item.offsetLeft - el.offsetLeft);
    const target =
      dir === 1
        ? starts.find((x) => x > left + 4)
        : starts.filter((x) => x < left - 4).pop();
    el.scrollTo({ left: target ?? (dir === 1 ? el.scrollWidth : 0), behavior: reducedMotion ? "auto" : "smooth" });
  };

  const btn =
    "grid size-9 place-items-center rounded-full border border-line bg-bg transition-colors duration-300 hover:border-accent hover:text-accent-ink disabled:pointer-events-none disabled:opacity-30";

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label}>
      <ul
        ref={track}
        tabIndex={0}
        aria-label={`${label}: scroll or use arrow keys`}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain rounded-media outline-offset-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((s, i) => (
          <li
            key={s.src}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${slides.length}${s.label ? `: ${s.label}` : ""}`}
            className={`shrink-0 snap-start ${WIDTHS[slideWidth]}`}
          >
            <div className={`overflow-hidden rounded-media p-3 md:p-4 ${HEIGHTS[height]}`} style={{ background: backdrop }}>
              <ZoomableImage
                src={s.src}
                width={s.width}
                height={s.height}
                alt={s.alt}
                sizes="(min-width: 1024px) 40vw, 80vw"
                buttonClassName="h-full"
                imageClassName="h-full w-full object-contain"
              />
            </div>
            {s.label && <p className="meta mt-2.5">{s.label}</p>}
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-center gap-2">
        <button type="button" onClick={() => go(-1)} disabled={index === 0} aria-label="Previous slide" className={btn}>
          <ChevronLeft aria-hidden className="size-4" strokeWidth={1.5} />
        </button>
        <button type="button" onClick={() => go(1)} disabled={atEnd} aria-label="Next slide" className={btn}>
          <ChevronRight aria-hidden className="size-4" strokeWidth={1.5} />
        </button>
        <p className="meta ml-2 tabular-nums" aria-live="polite">
          {index + 1} / {slides.length}
        </p>
      </div>
    </div>
  );
}
