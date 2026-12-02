import type { ReactNode } from "react";
import { Container } from "@/components/site/container";
import { StickyToc, type TocItem } from "./sticky-toc";

/** Two-column editorial layout: sticky contents rail (desktop only) + article column. */
export function CaseLayout({ toc, children }: { toc: TocItem[]; children: ReactNode }) {
  return (
    <Container className="mt-24 md:mt-36">
      <div className="lg:grid lg:grid-cols-12 lg:gap-8">
        <aside className="hidden lg:col-span-3 lg:block" aria-label="Case study contents">
          <StickyToc items={toc} />
        </aside>
        <div className="space-y-28 md:space-y-40 lg:col-span-9">{children}</div>
      </div>
    </Container>
  );
}
