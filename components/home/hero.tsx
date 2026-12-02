"use client";

import { motion } from "motion/react";
import { Container } from "@/components/site/container";
import { FluidHero } from "./fluid-hero";

const rise = {
  hidden: { opacity: 0, y: 12 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, delay: 0.08 + i * 0.1, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      <FluidHero />
      <Container className="relative z-10 flex min-h-[64svh] flex-col justify-end pb-16 pt-[16svh] md:min-h-[72svh] md:pb-24">
        <motion.h1
          id="hero-title"
          variants={rise}
          initial="hidden"
          animate="show"
          custom={0}
          className="max-w-[17ch] text-[clamp(44px,7.2vw,112px)] font-medium leading-[0.95] tracking-[-0.045em] text-balance"
        >
          Designing at the intersection of human behavior and technology.
        </motion.h1>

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
            Berkeley, California
          </motion.p>
        </div>
      </Container>
    </section>
  );
}
