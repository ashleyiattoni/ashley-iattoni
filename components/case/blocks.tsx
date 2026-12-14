import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import type { Project } from "@/content/projects";
import { Container } from "@/components/site/container";
import { ZoomableImage } from "./zoomable-image";
import { Reveal } from "@/components/ui/reveal";

/** Simple editorial table. */
export function DataTable({
  head,
  rows,
  rowHeaderWidth = "18%",
}: {
  head: string[];
  rows: ReactNode[][];
  /** Width of the first (row-header) column. */
  rowHeaderWidth?: string;
}) {
  return (
    <div
      className="-mx-[clamp(20px,4vw,64px)] overflow-x-auto px-[clamp(20px,4vw,64px)] md:mx-0 md:px-0"
    >
      <table className="w-full min-w-[640px] border-collapse text-left text-[15px] leading-[1.55]">
        <thead>
          <tr className="border-b border-fg/30">
            {head.map((h) => (
              <th key={h} scope="col" className="meta pb-3 pr-6 font-normal">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-line align-top">
              {r.map((cell, j) =>
                j === 0 ? (
                  <th
                    key={j}
                    scope="row"
                    className="py-4 pr-6 font-normal"
                    style={{ width: rowHeaderWidth }}
                  >
                    {cell}
                  </th>
                ) : (
                  <td key={j} className="py-4 pr-6 text-fg/80">
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Colour swatches sampled from a project's own UI. */
export function Swatches({
  colors,
  compact = false,
}: {
  colors: { name: string; hex: string; note?: string }[];
  /** Two columns at every size, for narrow side columns. */
  compact?: boolean;
}) {
  return (
    <ul className={`grid grid-cols-2 gap-4 ${compact ? "" : "md:grid-cols-4"}`}>
      {colors.map((c) => (
        <li key={c.hex}>
          <div
            className="aspect-[4/3] rounded-[10px] border border-line"
            style={{ background: c.hex }}
          />
          <p className="mt-3 text-[15px]">{c.name}</p>
          <p className="meta mt-1">{c.hex}</p>
          {c.note && <p className="mt-1 text-[13px] text-muted">{c.note}</p>}
        </li>
      ))}
    </ul>
  );
}

/** Definition-style spec list (label / value rows). */
export function SpecList({
  items,
}: {
  items: { label: string; value: ReactNode }[];
}) {
  return (
    <dl className="divide-y divide-line border-y border-line">
      {items.map((it) => (
        <div key={it.label} className="grid gap-1 py-4 md:grid-cols-9 md:gap-8">
          <dt className="meta md:col-span-2 md:pt-0.5">{it.label}</dt>
          <dd className="text-[16px] leading-[1.55] text-fg/85 md:col-span-7">
            {it.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Grid of app screens on a shared backdrop, each with a short label. */
export function ScreenGallery({
  screens,
  backdrop,
  columns = 3,
  zoomable = false,
}: {
  screens: {
    src: string;
    width: number;
    height: number;
    alt: string;
    label: string;
  }[];
  backdrop: string;
  columns?: 2 | 3 | 4 | 6;
  /** Click a screen to view it full-screen. */
  zoomable?: boolean;
}) {
  const sizes = {
    2: "(min-width: 1024px) 36vw, 50vw",
    3: "(min-width: 1024px) 22vw, 45vw",
    4: "(min-width: 1024px) 22vw, 45vw",
    6: "(min-width: 1024px) 12vw, 30vw",
  }[columns];
  const cols = {
    2: "grid-cols-2",
    3: "grid-cols-2 md:grid-cols-3",
    4: "grid-cols-2 md:grid-cols-4",
    6: "grid-cols-3 lg:grid-cols-6",
  }[columns];
  return (
    <ul
      className={`grid items-start ${columns === 6 ? "gap-x-3" : "gap-x-4"} gap-y-8 ${cols}`}
    >
      {screens.map((s) => (
        <li key={s.src}>
          <div
            className={`overflow-hidden ${columns === 6 ? "rounded-[10px] p-2" : "rounded-media p-3 md:p-4"}`}
            style={{ background: backdrop }}
          >
            {zoomable ? (
              <ZoomableImage
                src={s.src}
                width={s.width}
                height={s.height}
                alt={s.alt}
                sizes={sizes}
              />
            ) : (
              <Image
                src={s.src}
                width={s.width}
                height={s.height}
                alt={s.alt}
                quality={85}
                sizes={sizes}
                className="h-auto w-full"
              />
            )}
          </div>
          <p className="meta mt-3">{s.label}</p>
        </li>
      ))}
    </ul>
  );
}

/** Link to the next case study: a compact row with the cover sliding in on hover. */
export function NextProject({ project }: { project: Project }) {
  return (
    <Container className="mt-28 md:mt-36">
      <Reveal>
        <Link href={`/work/${project.slug}`} className="group grid items-center gap-6 border-t border-line pt-6 md:grid-cols-12">
          <div className="md:col-span-8">
            <p className="meta">Next project</p>
            <div className="mt-2 flex items-center gap-4">
              <p className="font-serif text-[clamp(36px,5.5vw,80px)] leading-[0.95] tracking-[-0.03em] transition-colors duration-300 group-hover:text-accent-ink">
                {project.title}
              </p>
              <ArrowUpRight
                aria-hidden
                strokeWidth={1}
                className="size-[clamp(28px,4vw,56px)] shrink-0 transition-transform duration-500 ease-out-quint group-hover:-translate-y-1.5 group-hover:translate-x-1.5"
              />
            </div>
            <p className="mt-2 text-[16px] text-muted">{project.subtitle}</p>
          </div>
          <div className="relative hidden aspect-video overflow-hidden rounded-media md:col-span-4 md:block">
            <Image
              src={project.cover.src}
              alt=""
              fill
              sizes="30vw"
              className="object-cover transition-transform duration-700 ease-out-quint group-hover:scale-[1.04]"
            />
          </div>
        </Link>
      </Reveal>
    </Container>
  );
}
