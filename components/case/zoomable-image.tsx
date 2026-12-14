"use client";

import Image from "next/image";
import { Maximize2, X } from "lucide-react";
import { useRef } from "react";

type Props = {
  src: string;
  width: number;
  height: number;
  alt: string;
  sizes: string;
  quality?: 75 | 85;
  /** Override the trigger/image sizing, e.g. to fit inside a fixed-height carousel slide. */
  buttonClassName?: string;
  imageClassName?: string;
};

/**
 * Image that opens full-screen in a native <dialog> when clicked.
 * <dialog> gives focus trapping, Esc-to-close and an inert background for free.
 */
export function ZoomableImage({
  src,
  width,
  height,
  alt,
  sizes,
  quality = 85,
  buttonClassName = "",
  imageClassName = "h-auto w-full",
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className={`group relative block w-full cursor-zoom-in ${buttonClassName}`}
        aria-label={`Enlarge image: ${alt}`}
      >
        <Image src={src} width={width} height={height} alt={alt} sizes={sizes} quality={quality} className={imageClassName} />
        <span
          aria-hidden
          className="absolute right-3 bottom-3 grid size-9 place-items-center rounded-full bg-fg/80 text-bg opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          <Maximize2 className="size-4" strokeWidth={1.5} />
        </span>
      </button>

      <dialog
        ref={dialog}
        aria-label={alt}
        className="m-0 h-dvh max-h-none w-dvw max-w-none cursor-zoom-out bg-transparent p-0 backdrop:bg-fg/95"
      >
        {/* Click anywhere to close; Esc and the close button cover keyboard users. */}
        <div className="flex h-full w-full items-center justify-center p-4 md:p-10" onClick={close}>
          <Image
            src={src}
            width={width}
            height={height}
            alt=""
            sizes="100vw"
            quality={85}
            loading="lazy"
            className="h-full w-full object-contain"
          />
        </div>
        <button
          type="button"
          onClick={close}
          className="fixed top-4 right-4 grid size-11 place-items-center rounded-full bg-bg text-fg"
          aria-label="Close enlarged image"
        >
          <X className="size-5" strokeWidth={1.5} />
        </button>
      </dialog>
    </>
  );
}
