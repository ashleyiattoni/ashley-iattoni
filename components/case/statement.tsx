import type { ReactNode } from "react";

/** A labelled statement, e.g. the problem or the How Might We question. */
export function Statement({ label, children, emphasis = false }: { label: string; children: ReactNode; emphasis?: boolean }) {
  return (
    <div className="grid gap-4 border-t border-line pt-5 md:grid-cols-9 md:gap-8">
      <p className="meta md:col-span-2">{label}</p>
      <p
        className={`md:col-span-7 ${
          emphasis
            ? "text-[clamp(24px,2.6vw,36px)] font-medium leading-[1.2] tracking-[-0.025em] text-balance"
            : "max-w-[60ch] text-[19px] leading-[1.6] text-fg/80"
        }`}
      >
        {children}
      </p>
    </div>
  );
}
