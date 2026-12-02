"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Project } from "@/content/projects";
import { useCanHover } from "@/lib/use-can-hover";
import { usePreview } from "./preview-provider";

/** Matches the CSS opacity transition; playback resets once the fade-out has finished. */
const FADE_MS = 450;

function Arrow({ className = "" }: { className?: string }) {
  return (
    <ArrowUpRight
      aria-hidden
      size={22}
      strokeWidth={1.25}
      className={`mt-1 shrink-0 transition-transform duration-500 ease-out-quint group-data-[active=true]:-translate-y-1 group-data-[active=true]:translate-x-1 ${className}`}
    />
  );
}

type Props = {
  project: Project;
  /** Load the cover eagerly (cards visible on first paint). */
  eager?: boolean;
};

export function ProjectCard({ project, eager = false }: Props) {
  const { slug, index, title, subtitle, disciplines, cover, preview, layout } = project;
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
      className="group block outline-none"
      data-active={active}
      onPointerEnter={(e) => e.pointerType === "mouse" && start()}
      onPointerLeave={(e) => e.pointerType === "mouse" && stop()}
      onFocus={start}
      onBlur={stop}
    >
      {/* Media: fixed aspect ratio → no layout shift. */}
      <div
        className={`relative isolate overflow-hidden rounded-media bg-line outline-offset-[6px] group-focus-visible:outline group-focus-visible:outline-1 group-focus-visible:outline-fg ${
          wide ? "aspect-video md:aspect-[21/9]" : "aspect-video"
        }`}
      >
        <div
          className={`absolute inset-0 transition-transform duration-700 ease-out-quint ${
            active && previewsEnabled ? "scale-[1.02]" : "scale-100"
          }`}
        >
          <Image
            src={cover.src}
            alt={cover.alt}
            fill
            quality={85}
            loading={eager ? "eager" : "lazy"}
            sizes={wide ? "(min-width: 1440px) 1312px, 100vw" : "(min-width: 1440px) 640px, (min-width: 768px) 50vw, 100vw"}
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
      </div>

      {/* Meta: stays put while the media animates.
          Half cards stack title → subtitle → disciplines. On desktop the wide card splits
          into the same two columns as the grid above, so its description aligns with column two. */}
      <div className={`mt-5 ${wide ? "md:grid md:grid-cols-2 md:gap-x-8" : ""}`}>
        <div className="flex items-start gap-4">
          <span className="meta w-6 shrink-0 pt-[0.6em] tabular-nums">{index}</span>
          <h3 className="min-w-0 flex-1 text-[clamp(22px,2vw,28px)] font-medium leading-tight tracking-[-0.025em]">
            {title}
          </h3>
          <Arrow className={wide ? "md:hidden" : ""} />
        </div>
        <div className={`flex items-start gap-4 pl-10 ${wide ? "md:pl-0" : ""}`}>
          <div className="min-w-0 flex-1">
            <p className={`mt-2 text-[17px] leading-snug text-muted ${wide ? "md:mt-1" : ""}`}>{subtitle}</p>
            <p className="mt-1 text-[13px] text-muted">{disciplines.join(" / ")}</p>
          </div>
          {wide && <Arrow className="hidden md:block" />}
        </div>
      </div>
    </Link>
  );
}
