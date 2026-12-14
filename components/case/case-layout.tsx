import type { ReactNode } from "react";
import { Container } from "@/components/site/container";
import { StickyToc, type TocItem } from "./sticky-toc";

/** Two-column editorial layout: sticky contents rail (desktop only) + article column. */
export function CaseLayout({ toc, children }: { toc: TocItem[]; children: ReactNode }) {
  return (
    <Container className="mt-20 md:mt-28">
      <div className="lg:grid lg:grid-cols-12 lg:gap-8">
        <aside className="hidden lg:col-span-2 lg:block" aria-label="Case study contents">
          <StickyToc items={toc} />
        </aside>
        <div className="space-y-20 md:space-y-28 lg:col-span-10">{children}</div>
      </div>
    </Container>
  );
}
