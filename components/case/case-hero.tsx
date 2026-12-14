import type { ReactNode } from "react";
import { Container } from "@/components/site/container";

export type MetaItem = { label: string; value: ReactNode };

type Props = {
  title: string;
  subtitle: string;
  intro: ReactNode;
  meta: MetaItem[];
  /** Full-width media shown under the intro. */
  media?: ReactNode;
};

/**
 * Title and subtitle on the left; the intro and project facts share a column on the right, aligned
 * to the top of the title so the header reads as one compact block.
 */
export function CaseHero({ title, subtitle, intro, meta, media }: Props) {
  return (
    <header>
      <Container className="pb-12 pt-[8svh] md:pb-16 md:pt-[11svh]">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <h1 className="font-serif text-[clamp(48px,8vw,128px)] leading-[0.92] tracking-[-0.035em]">{title}</h1>
            <p className="mt-6 max-w-[24ch] text-[clamp(22px,2.2vw,30px)] leading-[1.2] tracking-[-0.015em] text-fg/80">
              {subtitle}
            </p>
          </div>
          <div className="lg:col-span-5 lg:pt-3">
            <div className="max-w-[52ch] text-[17px] leading-[1.6] text-fg/75">{intro}</div>
            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-5">
              {meta.map((m) => (
                <div key={m.label}>
                  <dt className="meta">{m.label}</dt>
                  <dd className="mt-0.5 text-[14px] leading-snug">{m.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Container>

      {media && <Container>{media}</Container>}
    </header>
  );
}
