import Image from "next/image";
import type { ReactNode } from "react";

type Screen = { src: string; width: number; height: number; alt: string };

type Props = {
  title: string;
  before: Screen;
  after: Screen;
  beforeLabel?: string;
  afterLabel?: string;
  /** Why the change was made. */
  children: ReactNode;
  /** Backdrop behind the screens (defaults to the app's ink colour). */
  backdrop?: string;
};

/** Before/after comparison: two screens side by side plus the reasoning. */
export function ScreenPair({
  title,
  before,
  after,
  beforeLabel = "Early concept",
  afterLabel = "Redesign",
  children,
  backdrop = "#2b2d3b",
}: Props) {
  return (
    <article className="grid gap-8 md:grid-cols-9 md:gap-8">
      <div className="md:col-span-3">
        <h3 className="font-serif text-[22px] tracking-[-0.01em]">{title}</h3>
        <div className="mt-4 space-y-4 text-[16px] leading-[1.6] text-fg/80 [&_strong]:font-extrabold [&_strong]:text-fg">
          {children}
        </div>
      </div>
      {/* Screens keep their natural proportions (early frames are taller) — nothing is cropped. */}
      <div className="grid grid-cols-2 items-start gap-3 md:col-span-6 md:gap-4">
        {[
          { s: before, label: beforeLabel },
          { s: after, label: afterLabel },
        ].map(({ s, label }) => (
          <figure key={label}>
            <div className="overflow-hidden rounded-media p-3 md:p-5" style={{ background: backdrop }}>
              <Image
                src={s.src}
                width={s.width}
                height={s.height}
                alt={s.alt}
                quality={85}
                sizes="(min-width: 1024px) 26vw, 45vw"
                className="h-auto w-full"
              />
            </div>
            <figcaption className="meta mt-3">{label}</figcaption>
          </figure>
        ))}
      </div>
    </article>
  );
}
