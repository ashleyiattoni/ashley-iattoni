import type { ReactNode } from "react";
import { Container } from "@/components/site/container";

export type MetaItem = { label: string; value: ReactNode };

type Props = {
  index: string;
  title: string;
  subtitle: string;
  intro: ReactNode;
  meta: MetaItem[];
  /** Full-width media shown under the intro. */
  media?: ReactNode;
};

export function CaseHero({ index, title, subtitle, intro, meta, media }: Props) {
  return (
    <header>
      <Container className="pb-14 pt-[10svh] md:pb-20 md:pt-[14svh]">
        <p className="meta">{index} · Case study</p>
        <h1 className="mt-6 text-[clamp(48px,9vw,144px)] font-medium leading-[0.9] tracking-[-0.05em]">{title}</h1>
        <div className="mt-10 grid gap-8 md:mt-14 md:grid-cols-12">
          <p className="text-[clamp(22px,2.2vw,30px)] leading-[1.2] tracking-[-0.02em] md:col-span-5">{subtitle}</p>
          <div className="max-w-[56ch] text-[18px] leading-[1.6] text-muted md:col-span-6 md:col-start-7">{intro}</div>
        </div>
      </Container>

      {media && <Container>{media}</Container>}

      <Container>
        <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-8 border-t border-line pt-6 md:mt-14 md:grid-cols-3 lg:grid-cols-6">
          {meta.map((m) => (
            <div key={m.label}>
              <dt className="meta">{m.label}</dt>
              <dd className="mt-2 text-[15px] leading-snug">{m.value}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </header>
  );
}
