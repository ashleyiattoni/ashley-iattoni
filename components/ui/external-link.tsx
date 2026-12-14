import { ArrowUpRight } from "lucide-react";
import type { ComponentPropsWithoutRef } from "react";

/** Text link that opens in a new tab, with a small ↗ indicator. */
export function ExternalLink({ children, className = "", ...props }: ComponentPropsWithoutRef<"a">) {
  return (
    <a
      target="_blank"
      rel="noopener noreferrer"
      className={`group inline-flex items-center gap-1 transition-colors duration-300 hover:text-accent-ink ${className}`}
      {...props}
    >
      {children}
      <ArrowUpRight
        aria-hidden
        size={14}
        strokeWidth={1.5}
        className="transition-transform duration-300 ease-out-quint group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
