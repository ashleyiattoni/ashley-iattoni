"use client";

import { motion } from "motion/react";
import { useCallback, useRef } from "react";
import { Container } from "@/components/site/container";
import { FluidHero, type PointerListener } from "./fluid-hero";
import { NameTag3D } from "./name-tag-3d";

const rise = {
  hidden: { opacity: 0, y: 12 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, delay: 0.08 + i * 0.1, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

const HEADLINE = "Designing at the intersection of human behavior and technology.";
// The headline always wraps short of the name tag (whose width, --tag-w, is set on the hero container).
// On phones it's also smaller, so it fits in the ~60% left of the tag.
const HEADLINE_SIZE = "text-[clamp(30px,7.2vw,112px)] sm:text-[clamp(44px,7.2vw,112px)]";
const HEADLINE_CLASS = `max-w-[min(17ch,calc(100%-var(--tag-w)-28px))] ${HEADLINE_SIZE} font-normal leading-[0.95] tracking-[-0.045em] text-balance`;

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const maskRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);

  // Where the fluid blob is, the headline turns pink: a pink copy of the text sits on top of the real one,
  // masked to a soft circle that follows the same eased pointer as the fluid.
  const onPointer = useCallback<PointerListener>((p) => {
    const section = sectionRef.current;
    const title = titleRef.current;
    const mask = maskRef.current;
    if (!section || !title || !mask) return;
    if (!p) {
      title.style.setProperty("--blob", "0");
      return;
    }
    const s = section.getBoundingClientRect();
    // Coordinates are relative to the (padded) mask layer, which is where the gradient is drawn.
    const m = mask.getBoundingClientRect();
    title.style.setProperty("--mx", `${p.x - (m.left - s.left)}px`);
    title.style.setProperty("--my", `${p.y - (m.top - s.top)}px`);
    title.style.setProperty("--blob", "1");
  }, []);

  return (
    <section ref={sectionRef} aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      <FluidHero onPointer={onPointer} />
      <Container className="relative z-10 flex min-h-[64svh] flex-col justify-end pb-16 pt-[16svh] [--tag-w:132px] md:min-h-[72svh] md:pb-24 md:[--tag-w:190px] lg:[--tag-w:240px] xl:[--tag-w:280px]">
        <NameTag3D bounds={sectionRef} anchor={headlineRef} />
        <motion.div ref={titleRef} variants={rise} initial="hidden" animate="show" custom={0} className="relative">
          <h1 ref={headlineRef} id="hero-title" className={HEADLINE_CLASS}>
            {HEADLINE}
          </h1>
          {/* A mask clips to its element's box, and the tight leading pushes descenders (the "gy" in
              "technology") outside it. Padding on every side, offset by the same negative inset, keeps the
              text in exactly the same place while giving the glyphs room. */}
          <div
            ref={maskRef}
            aria-hidden
            className={`pointer-events-none absolute -inset-[0.3em] select-none p-[0.3em] ${HEADLINE_SIZE} text-accent opacity-[var(--blob,0)] transition-opacity duration-500 [mask-image:radial-gradient(circle_170px_at_var(--mx,-999px)_var(--my,-999px),black_35%,transparent_100%)]`}
          >
            <p className={HEADLINE_CLASS}>{HEADLINE}</p>
          </div>
        </motion.div>

        <div className="mt-12 grid gap-8 md:mt-16 md:grid-cols-12 md:items-end">
          <motion.p
            variants={rise}
            initial="hidden"
            animate="show"
            custom={1}
            className="max-w-[40ch] text-balance text-[19px] leading-[1.45] text-muted md:col-span-6 md:text-[21px]"
          >
            I’m Ashley, a multidisciplinary designer studying Cognitive Science and Data Science at UC Berkeley.
          </motion.p>
          <motion.p
            variants={rise}
            initial="hidden"
            animate="show"
            custom={2}
            className="meta md:col-span-4 md:col-start-9 md:text-right"
          >
            Product · UX research · Brand
            <br />
            Berkeley, CA
          </motion.p>
        </div>
      </Container>
    </section>
  );
}
