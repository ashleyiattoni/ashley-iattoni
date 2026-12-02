"use client";

import { useEffect, useState } from "react";

export type TocItem = { id: string; title: string };

/** Subtle sticky table of contents that highlights the section currently in view. */
export function StickyToc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const sections = items
      .map((i) => document.getElementById(i.id))
      .filter((el): el is HTMLElement => !!el);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length) {
          visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          setActive(visible[0].target.id);
        }
      },
      // A band across the upper third of the viewport decides the "current" section.
      { rootMargin: "-20% 0px -65% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav className="sticky top-10">
      <ol className="space-y-2.5">
        {items.map((item, i) => {
          const isActive = item.id === active;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={isActive ? "location" : undefined}
                className={`group flex items-baseline gap-3 text-[14px] transition-colors duration-300 ${
                  isActive ? "text-fg" : "text-muted hover:text-fg"
                }`}
              >
                <span className="meta w-5 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <span>{item.title}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
