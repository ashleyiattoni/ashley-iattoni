"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { site } from "@/content/site";
import { useCopy } from "@/lib/use-copy";
import { NameTag, REEL_Y, useTagLayout } from "../name-tag";
import type { Layout, SceneApi } from "./scene";

/*
 * Real-3D name tag on desktop; the 2D tag everywhere else.
 *
 * 3D runs only with a fine pointer, at ≥768px, without reduced motion, and with WebGL2. three.js is
 * imported after the page is idle, so it never competes with first paint. If anything fails to load or
 * initialise, the 2D tag takes over.
 */

const QUERY = "(min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const ASPECT = 326 / 228;
/** Where the cord meets the card, as a fraction of card height from the top (matches the punched slot). */
const SLOT = 0.06;

function useWants3D() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(QUERY);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}

let webgl2: boolean | null = null;
function hasWebGL2() {
  if (webgl2 === null) {
    try {
      webgl2 = !!document.createElement("canvas").getContext("webgl2");
    } catch {
      webgl2 = false;
    }
  }
  return webgl2;
}

export function NameTag3D(props: { bounds: RefObject<HTMLElement | null>; anchor: RefObject<HTMLElement | null> }) {
  const wants = useWants3D();
  const [failed, setFailed] = useState(false);
  if (!wants || failed || !hasWebGL2()) return <NameTag {...props} />;
  return <Badge3D {...props} onFail={() => setFailed(true)} />;
}

/** Converts the 2D layout (relative to the hero container) into section px for the scene. */
function toScene(wrap: HTMLElement | null, l: { left: number; cord: number }): Layout | null {
  const container = wrap?.offsetParent as HTMLElement | null;
  if (!wrap || !container) return null;
  const width = wrap.offsetWidth;
  return {
    anchorX: container.offsetLeft + l.left + width / 2,
    anchorY: container.offsetTop + REEL_Y.md,
    cord: l.cord + width * ASPECT * SLOT,
    width,
  };
}

function Badge3D({
  bounds,
  anchor,
  onFail,
}: {
  bounds: RefObject<HTMLElement | null>;
  anchor: RefObject<HTMLElement | null>;
  onFail: () => void;
}) {
  // Invisible stand-in with the 2D tag's box, so the shared layout hook measures the same spot.
  const wrapRef = useRef<HTMLDivElement>(null);
  const layout = useTagLayout(anchor, wrapRef, REEL_Y.md);
  const apiRef = useRef<SceneApi | null>(null);
  const [ready, setReady] = useState(false);
  const [touched, setTouched] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const { copied, copy } = useCopy();
  const onFailRef = useRef(onFail);
  const layoutRef = useRef(layout);
  useEffect(() => {
    onFailRef.current = onFail;
  });

  // Keep the latest layout for boot, and push re-layouts into a running scene.
  useEffect(() => {
    layoutRef.current = layout;
    const l = layout && toScene(wrapRef.current, layout);
    if (l) apiRef.current?.setLayout(l);
  }, [layout, ready]);

  const placed = layout !== null;

  // Boot the scene once the layout is known and the browser is idle.
  useEffect(() => {
    const section = bounds.current;
    if (!placed || !section) return;
    let cancelled = false;
    let api: SceneApi | null = null;
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    // Inline styles: this element is created at runtime, outside React's markup.
    Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", zIndex: "20", pointerEvents: "none" });
    section.appendChild(canvas);

    const boot = async () => {
      try {
        const { createNameTagScene } = await import("./scene");
        const first = layoutRef.current && toScene(wrapRef.current, layoutRef.current);
        if (cancelled || !first) return;
        api = await createNameTagScene({
          section,
          canvas,
          layout: first,
          onFlip: setFlipped,
          onInteract: () => setTouched(true),
          onReady: () => setReady(true),
        });
        if (cancelled) api.dispose();
        else apiRef.current = api;
      } catch (err) {
        console.warn("3D name tag unavailable, using 2D", err);
        if (!cancelled) onFailRef.current();
      }
    };
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(() => void boot(), { timeout: 1500 })
      : window.setTimeout(() => void boot(), 200);

    return () => {
      cancelled = true;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      api?.dispose();
      apiRef.current = null;
      canvas.remove();
    };
  }, [placed, bounds]);

  const cord = layout?.cord ?? 84;
  const tug = (e: React.KeyboardEvent) => {
    const d = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 40] }[e.key];
    if (!d) return;
    e.preventDefault();
    apiRef.current?.tug(d[0], d[1]);
  };

  return (
    <div
      ref={wrapRef}
      style={{ left: layout?.left ?? undefined }}
      className="group pointer-events-none absolute right-[clamp(20px,4vw,64px)] top-0 z-20 w-[var(--tag-w)] [--tag-h:calc(var(--tag-w)*326/228)]"
    >
      {/* Keyboard and screen-reader version of the badge; the canvas itself is decorative. */}
      <div
        style={{ top: `calc(${REEL_Y.md + cord}px + var(--tag-h) + 12px)` }}
        className="pointer-events-auto absolute left-1/2 -translate-x-1/2"
      >
        <button
          type="button"
          onClick={() => apiRef.current?.flip()}
          onKeyDown={tug}
          className="sr-only rounded-full bg-fg px-3 py-1.5 text-[13px] text-bg focus-visible:not-sr-only focus-visible:block focus-visible:whitespace-nowrap"
        >
          {flipped ? "Flip name tag to the front" : "Flip name tag (Ashley Iattoni, Product Designer & Aspiring PM)"}
        </button>
        <div className="sr-only">
          <p>Name tag: Ashley Iattoni, Product Designer &amp; Aspiring PM, Berkeley, CA. UC Berkeley, Cognitive Science + Data Science.</p>
        </div>
        <ul className="sr-only focus-within:not-sr-only focus-within:mt-2 focus-within:flex focus-within:flex-col focus-within:gap-1 focus-within:whitespace-nowrap focus-within:rounded-xl focus-within:bg-white focus-within:p-3 focus-within:text-[13px] focus-within:shadow-lg">
          <li>
            <button type="button" onClick={() => copy(site.email)} className="hover:text-accent-ink">
              {copied ? "Copied" : `Copy email (${site.email})`}
            </button>
            <span role="status" className="sr-only">
              {copied ? "Email copied" : ""}
            </span>
          </li>
          <li>
            <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-accent-ink">
              LinkedIn<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
          <li>
            <a href={site.resume} target="_blank" rel="noopener noreferrer" className="hover:text-accent-ink">
              Résumé<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        </ul>
      </div>

      {/* Hint under the resting card; fades once someone has played with it. */}
      <p
        aria-hidden
        style={{ top: `calc(${REEL_Y.md + cord}px + var(--tag-h) + 18px)` }}
        className={`absolute left-1/2 w-max -translate-x-1/2 text-[12px] text-muted transition-opacity duration-500 group-focus-within:opacity-0 ${
          ready && !touched ? "opacity-100" : "opacity-0"
        }`}
      >
        Drag the tag · click to flip
      </p>
    </div>
  );
}
