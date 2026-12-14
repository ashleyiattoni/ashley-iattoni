import type { ReactNode } from "react";

/** A labelled statement, e.g. the problem or the How Might We question. */
export function Statement({ label, children, emphasis = false }: { label: string; children: ReactNode; emphasis?: boolean }) {
  return (
    <div className="grid gap-2 md:grid-cols-9 md:gap-8">
      <p className="meta md:col-span-2 md:pt-1">{label}</p>
      <p
        className={`md:col-span-7 ${
          emphasis
            ? "font-serif text-[clamp(22px,2.4vw,32px)] leading-[1.2] tracking-[-0.015em] text-balance"
            : "max-w-[60ch] text-[17px] leading-[1.6] text-fg/80"
        }`}
      >
        {children}
      </p>
    </div>
  );
}
