import { Plus } from "lucide-react";
import type { ReactNode } from "react";

/**
 * Native <details> disclosure: keyboard and screen-reader support for free. The open/close height
 * animation lives in globals.css (`.disclosure::details-content`).
 */
export function Disclosure({
  summary,
  children,
  hint,
  className = "",
}: {
  summary: ReactNode;
  children: ReactNode;
  /** Small muted note after the summary, e.g. "4 areas". */
  hint?: string;
  className?: string;
}) {
  return (
    <details className={`disclosure group/d ${className}`}>
      <summary className="flex cursor-pointer list-none items-center gap-3 py-4 text-[17px] transition-colors duration-300 hover:text-accent-ink [&::-webkit-details-marker]:hidden">
        <span className="grid size-6 shrink-0 place-items-center rounded-full border border-line transition-[rotate,background-color,border-color] duration-300 group-open/d:rotate-45 group-open/d:border-accent group-open/d:bg-accent group-open/d:text-white">
          <Plus aria-hidden className="size-3.5" strokeWidth={1.75} />
        </span>
        <span className="flex-1">{summary}</span>
        {hint && <span className="meta">{hint}</span>}
      </summary>
      <div className="pb-6 pl-9 text-[16px] leading-[1.6] text-fg/80 [&_strong]:font-extrabold [&_strong]:text-fg">{children}</div>
    </details>
  );
}

/** Stack of disclosures separated by hairlines. */
export function Accordion({ items }: { items: { title: ReactNode; hint?: string; body: ReactNode }[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((it, i) => (
        <Disclosure key={i} summary={it.title} hint={it.hint}>
          {it.body}
        </Disclosure>
      ))}
    </div>
  );
}
