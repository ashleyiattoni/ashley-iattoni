"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Project } from "@/content/projects";
import { CardText } from "./project-card";
import { CursorPill } from "./cursor-pill";

const OP = "/images/open-project";

type Tile = { src: string; area: "flyer" | "a" | "b"; position?: string };
type Season = { label: string; anchor: string; tiles: Tile[] };

/**
 * One card per semester, each linking to its own chapter of the case study.
 * `anchor` must match the section ids in app/work/open-project/page.tsx.
 */
const seasons: Season[] = [
  {
    label: "Fall 2026",
    anchor: "fall-2026",
    tiles: [
      { src: `${OP}/flyer-front-fall-2026.png`, area: "flyer" },
      { src: `${OP}/figma/fa26/mascots.png`, area: "a" },
      { src: `${OP}/figma/fa26/stickers.png`, area: "b" },
    ],
  },
  {
    label: "Spring 2026",
    anchor: "spring-2026",
    tiles: [
      { src: `${OP}/flyer-front-sp26.png`, area: "flyer" },
      { src: `${OP}/figma/sp26/elements.png`, area: "a", position: "50% 78%" },
      { src: `${OP}/stickers-sp26.png`, area: "b", position: "50% 30%" },
    ],
  },
];

/** Fall and Spring as two separate cards, laid out like the other half-width project cards. */
export function OpenProjectCards({ project }: { project: Project }) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {seasons.map((season) => (
        <SeasonCard key={season.anchor} project={project} season={season} />
      ))}
    </div>
  );
}

function SeasonCard({ project, season }: { project: Project; season: Season }) {
  const [active, setActive] = useState(false);

  return (
    <Link
      href={`/work/${project.slug}#${season.anchor}`}
      className="group relative isolate block aspect-[4/3] overflow-hidden rounded-media bg-[#0b0d24] outline-none outline-offset-[6px] focus-visible:outline-2 focus-visible:outline-accent-ink sm:aspect-video"
      onPointerEnter={(e) => e.pointerType === "mouse" && setActive(true)}
      onPointerLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
    >
      {/* Flyer on the left, two smaller pieces from the same semester stacked on the right. */}
      <div className="grid h-full grid-cols-[1.3fr_0.5fr] grid-rows-2 gap-[3px] [grid-template-areas:'flyer_a''flyer_b']">
        {season.tiles.map((t, i) => (
          <div key={t.src} className="relative overflow-hidden bg-[#14162e]" style={{ gridArea: t.area }}>
            <Image
              src={t.src}
              alt=""
              fill
              quality={85}
              sizes={t.area === "flyer" ? "(min-width: 768px) 36vw, 72vw" : "(min-width: 768px) 14vw, 28vw"}
              className="object-cover transition-transform duration-700 ease-out-quint motion-reduce:transition-none"
              style={{
                objectPosition: t.position ?? "50% 50%",
                transform: active ? "scale(1.045)" : "scale(1)",
                transitionDelay: active ? `${i * 50}ms` : "0ms",
              }}
            />
          </div>
        ))}
      </div>

      <CardText
        title={`Open Project · ${season.label}`}
        subtitle={project.subtitle}
        disciplines={project.disciplines}
        lifted={active}
        strong
      />
      <CursorPill />
    </Link>
  );
}
