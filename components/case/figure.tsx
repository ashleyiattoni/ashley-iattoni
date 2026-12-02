import Image from "next/image";
import type { ReactNode } from "react";
import { ZoomableImage } from "./zoomable-image";
import { Reveal } from "@/components/ui/reveal";

type Props = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption?: ReactNode;
  /** Background behind the image, e.g. to give screenshots room to breathe. */
  backdrop?: string;
  /** Inner padding when a backdrop is used. */
  padded?: boolean;
  sizes?: string;
  className?: string;
  quality?: 75 | 85;
  /** Hairline border, for light screenshots that would otherwise bleed into the page. */
  bordered?: boolean;
  /** Click to view full-screen. */
  zoomable?: boolean;
};

export function Figure({
  src,
  width,
  height,
  alt,
  caption,
  backdrop,
  padded = false,
  sizes = "(min-width: 1024px) 75vw, 100vw",
  className = "",
  quality = 85,
  bordered = false,
  zoomable = false,
}: Props) {
  const frame = [
    "isolate overflow-hidden rounded-media",
    padded && "p-[clamp(16px,4vw,56px)]",
    bordered && "border border-line",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <Reveal className={className}>
      <figure>
        <div
          className={frame}
          style={backdrop ? { background: backdrop } : undefined}
        >
          {zoomable ? (
            <ZoomableImage
              src={src}
              width={width}
              height={height}
              alt={alt}
              sizes={sizes}
              quality={quality}
            />
          ) : (
            <Image
              src={src}
              width={width}
              height={height}
              alt={alt}
              sizes={sizes}
              quality={quality}
              className="h-auto w-full"
            />
          )}
        </div>
        {caption && (
          <figcaption className="mt-3 max-w-[70ch] text-[13px] leading-relaxed text-muted">
            {caption}
          </figcaption>
        )}
      </figure>
    </Reveal>
  );
}

/** Caption-only helper for media that isn't a next/image (video, galleries). */
export function Caption({ children }: { children: ReactNode }) {
  return (
    <p className="mt-3 max-w-[70ch] text-[13px] leading-relaxed text-muted">
      {children}
    </p>
  );
}
