"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

/*
 * Footer mini game. The game code loads only when the footer comes near the viewport; until then a
 * sky-coloured placeholder of the same size holds the space so nothing shifts.
 */

const Game = dynamic(() => import("./game"), { ssr: false, loading: () => <Placeholder /> });

function Placeholder() {
  return <div aria-hidden className="h-40 rounded-2xl bg-gradient-to-b from-[#8fd3ff] to-[#d8f1ff] md:h-56" />;
}

export function FooterGame() {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return <div ref={ref}>{near ? <Game /> : <Placeholder />}</div>;
}
