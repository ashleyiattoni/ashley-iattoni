import type { ReactNode } from "react";
import { Reveal } from "@/components/ui/reveal";

type Props = {
  id: string;
  /** Two-digit index, matches the contents rail. */
  index: string;
  title: string;
  children: ReactNode;
};

export function Section({ id, index, title, children }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-10">
      <Reveal className="flex items-baseline gap-4 border-t border-line pt-5">
        <span className="meta tabular-nums">{index}</span>
        <h2 id={`${id}-title`} className="meta !text-fg">
          {title}
        </h2>
      </Reveal>
      <div className="mt-10 md:mt-14">{children}</div>
    </section>
  );
}

/** Large editorial lead sentence opening a section. */
export function Lead({ children }: { children: ReactNode }) {
  return (
    <p className="max-w-[28ch] text-[clamp(26px,3vw,40px)] font-medium leading-[1.15] tracking-[-0.03em] text-balance">
      {children}
    </p>
  );
}

/** Body copy block. */
export function Prose({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`max-w-[62ch] space-y-5 text-[18px] leading-[1.65] text-fg/80 [&_strong]:font-medium [&_strong]:text-fg ${className}`}
    >
      {children}
    </div>
  );
}

/** Small heading inside a section. */
export function Subhead({ children }: { children: ReactNode }) {
  return <h3 className="text-[20px] font-medium tracking-[-0.015em]">{children}</h3>;
}
