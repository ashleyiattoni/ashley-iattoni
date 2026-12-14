"use client";

import Image from "next/image";
import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Project } from "@/content/projects";
import { useCanHover } from "@/lib/use-can-hover";
import { usePreview } from "./preview-provider";
import { CursorPill } from "./cursor-pill";

/** Matches the CSS opacity transition; playback resets once the fade-out has finished. */
const FADE_MS = 450;

type Props = {
  project: Project;
  /** Load the cover eagerly (cards visible on first paint). */
  eager?: boolean;
};

export function ProjectCard({ project, eager = false }: Props) {
  const { slug, title, subtitle, disciplines, cover, preview, layout } = project;
  const wide = layout === "wide";

  const canHover = useCanHover();
  const reducedMotion = useReducedMotion();
  // Previews only on real pointers, and never when the user asked for reduced motion.
  const previewsEnabled = canHover && !reducedMotion;

  const { activeId, setActiveId } = usePreview();
  const videoRef = useRef<HTMLVideoElement>(null);
  const intentRef = useRef(false);
  const resetTimer = useRef<number | undefined>(undefined);

  const [active, setActive] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const [failed, setFailed] = useState(false);

  const stop = useCallback(() => {
    intentRef.current = false;
    setActive(false);
    setShowVideo(false);
    window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => {
      const v = videoRef.current;
      if (v && !intentRef.current) {
        v.pause();
        v.currentTime = 0;
      }
    }, FADE_MS);
  }, []);

  const start = useCallback(() => {
    intentRef.current = true;
    setActive(true);
    setActiveId(slug);
    window.clearTimeout(resetTimer.current);

    const v = videoRef.current;
    if (!v || failed) return;
    // Attach the source on first intent so no preview downloads until someone hovers.
    if (!v.getAttribute("src")) v.src = preview.src;
    v.play().catch(() => {
      // Autoplay blocked or decode error: stay on the static cover.
    });
  }, [failed, preview.src, setActiveId, slug]);

  // Another card took over: stop this one.
  useEffect(() => {
    if (activeId !== slug && intentRef.current) stop();
  }, [activeId, slug, stop]);

  useEffect(() => () => window.clearTimeout(resetTimer.current), []);

  return (
    <Link
      href={`/work/${slug}`}
      className="group relative isolate block aspect-[4/3] overflow-hidden rounded-media bg-line outline-none outline-offset-[6px] focus-visible:outline-2 focus-visible:outline-accent-ink sm:aspect-video"
      data-active={active}
      onPointerEnter={(e) => e.pointerType === "mouse" && start()}
      onPointerLeave={(e) => e.pointerType === "mouse" && stop()}
      onFocus={start}
      onBlur={stop}
    >
      {/* Media: fixed aspect ratio → no layout shift. */}
      <div
        className={`absolute inset-0 transition-transform duration-700 ease-out-quint ${
          active && previewsEnabled ? "scale-[1.03]" : "scale-100"
        }`}
      >
        <Image
          src={cover.src}
          alt={cover.alt}
          fill
          quality={85}
          loading={eager ? "eager" : "lazy"}
          sizes={wide ? "(min-width: 1440px) 1312px, 100vw" : "(min-width: 1440px) 660px, (min-width: 768px) 50vw, 100vw"}
          className="object-cover"
        />
        {previewsEnabled && !failed && (
          <video
            ref={videoRef}
            aria-hidden
            tabIndex={-1}
            muted
            loop
            playsInline
            preload="none"
            disablePictureInPicture
            onPlaying={() => intentRef.current && setShowVideo(true)}
            onError={() => setFailed(true)}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[450ms] ease-out ${
              showVideo ? "opacity-100" : "opacity-0"
            }`}
          />
        )}
      </div>

      <CardText title={title} subtitle={subtitle} disciplines={disciplines} lifted={active} />
      <CursorPill />
    </Link>
  );
}

/** Title block that sits on the media, over a soft scrim so it reads on any cover. */
export function CardText({
  title,
  subtitle,
  disciplines,
  lifted,
  strong = false,
}: {
  title: string;
  subtitle: string;
  disciplines: string[];
  lifted: boolean;
  /** Heavier scrim for busy artwork. */
  strong?: boolean;
}) {
  return (
    <>
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t to-transparent ${
          strong ? "h-[75%] from-black/90 via-black/60" : "h-[60%] from-black/65 via-black/25"
        }`}
      />
      <div
        className={`absolute inset-x-0 bottom-0 z-10 p-5 text-white transition-transform duration-500 ease-out-quint [text-shadow:0_1px_14px_rgba(0,0,0,0.45)] md:p-7 ${
          lifted ? "-translate-y-1" : "translate-y-0"
        }`}
      >
        <h3 className="font-serif text-[clamp(24px,2.3vw,34px)] leading-[1.05] tracking-[-0.02em]">{title}</h3>
        <p className="mt-1.5 text-[15px] leading-snug text-white/90 md:text-[16px]">{subtitle}</p>
        <p className="mt-1 text-[12px] text-white/75">{disciplines.join(" / ")}</p>
      </div>
    </>
  );
}
