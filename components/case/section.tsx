import type { ReactNode } from "react";
import { Reveal } from "@/components/ui/reveal";

type Props = {
  id: string;
  title: string;
  children: ReactNode;
};

export function Section({ id, title, children }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-10">
      <Reveal>
        <h2 id={`${id}-title`} className="font-serif text-[clamp(28px,3vw,40px)] leading-[1.05] tracking-[-0.02em]">
          {title}
        </h2>
      </Reveal>
      <div className="mt-8 md:mt-10">{children}</div>
    </section>
  );
}

/** Large editorial lead sentence opening a section. */
export function Lead({ children }: { children: ReactNode }) {
  return (
    <p className="max-w-[30ch] text-[clamp(22px,2.4vw,30px)] leading-[1.2] tracking-[-0.02em] text-balance">
      {children}
    </p>
  );
}

/** Body copy block. */
export function Prose({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`max-w-[62ch] space-y-4 text-[17px] leading-[1.65] text-fg/80 [&_strong]:font-extrabold [&_strong]:text-fg ${className}`}
    >
      {children}
    </div>
  );
}

/** Small heading inside a section. */
export function Subhead({ children }: { children: ReactNode }) {
  return <h3 className="text-[19px] tracking-[-0.01em]">{children}</h3>;
}
