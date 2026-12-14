"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { createGame, type GameState } from "./engine";

const MUTE_KEY = "footer-game-muted";
const SWIPE = 16; // px of downward travel that turns a touch into a duck

type Game = ReturnType<typeof createGame>;

export default function FooterGame() {
  const reducedMotion = !!useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);
  const [state, setState] = useState<GameState>("idle");
  const [result, setResult] = useState({ score: 0, best: 0 });
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const game = createGame(
      canvas,
      {
        onState: (s, score, best) => {
          setState(s);
          setResult({ score, best });
        },
      },
      { reducedMotion },
    );
    gameRef.current = game;
    let storedMuted = true;
    try {
      storedMuted = localStorage.getItem(MUTE_KEY) !== "0";
    } catch {}
    game.setMuted(true); // audio can only start from a click; an earlier unmute resumes on the next one
    setMuted(storedMuted);

    const ro = new ResizeObserver(() => game.resize(stage.clientWidth, stage.clientHeight));
    ro.observe(stage);
    const io = new IntersectionObserver(([e]) => game.setVisible(e.isIntersecting));
    io.observe(stage);
    return () => {
      ro.disconnect();
      io.disconnect();
      game.dispose();
      gameRef.current = null;
    };
  }, [reducedMotion]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    gameRef.current?.setMuted(next);
    try {
      localStorage.setItem(MUTE_KEY, next ? "1" : "0");
    } catch {}
    stageRef.current?.focus();
  };

  // Sound remembered as "on" only starts after a real gesture inside the game.
  const unlockSound = () => {
    if (!muted) gameRef.current?.setMuted(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const g = gameRef.current;
    if (!g || e.target !== e.currentTarget) return;
    if (e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "Enter") {
      e.preventDefault(); // keep Space from scrolling the page while playing
      if (!e.repeat) {
        unlockSound();
        g.jumpDown();
      }
    } else if (e.key === "ArrowDown" || e.key === "s") {
      if (g.getState() === "running") e.preventDefault();
      g.duck(true);
    }
  };
  const onKeyUp = (e: React.KeyboardEvent) => {
    const g = gameRef.current;
    if (!g) return;
    if (e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "Enter") g.jumpUp();
    else if (e.key === "ArrowDown" || e.key === "s") g.duck(false);
  };

  // Mouse: press to jump (hold for a higher jump). Touch: tap to jump, swipe down to duck.
  const touch = useRef<{ y: number; ducked: boolean } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    const g = gameRef.current;
    if (!g) return;
    unlockSound();
    if (e.pointerType === "mouse") {
      if (e.button !== 0) return;
      g.jumpDown();
      return;
    }
    if (g.getState() !== "running") {
      g.jumpDown(); // a tap starts the game
      return;
    }
    touch.current = { y: e.clientY, ducked: false };
    try {
      e.currentTarget.setPointerCapture(e.pointerId); // keep the swipe even if the finger leaves the stage
    } catch {}
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const t = touch.current;
    if (!t || t.ducked) return;
    if (e.clientY - t.y > SWIPE) {
      t.ducked = true;
      gameRef.current?.duck(true);
    }
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const g = gameRef.current;
    if (!g) return;
    if (e.pointerType === "mouse") return g.jumpUp();
    const t = touch.current;
    touch.current = null;
    if (!t) return;
    if (t.ducked) g.duck(false);
    else {
      g.jumpDown(true); // taps give a full-height jump
      g.jumpUp();
    }
  };

  const playing = state === "running";
  const hint =
    state === "idle"
      ? "Press space or tap to play"
      : state === "paused"
        ? "Paused. Press space or tap to continue"
        : state === "over"
          ? "Ouch! Press space or tap to try again"
          : "";

  return (
    <div
      ref={stageRef}
      role="application"
      aria-label="Mini game: help Ashley jump over flowers and duck under bees. Space or up arrow to jump, down arrow to duck."
      aria-roledescription="game"
      tabIndex={0}
      onKeyDown={onKeyDown}
      onKeyUp={onKeyUp}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onBlur={() => {
        gameRef.current?.jumpUp();
        gameRef.current?.duck(false);
      }}
      className={`relative h-40 cursor-pointer select-none overflow-hidden rounded-2xl outline-offset-4 md:h-56 ${
        playing ? "touch-none" : "touch-pan-y"
      }`}
    >
      <canvas ref={canvasRef} aria-hidden className="block size-full [image-rendering:pixelated]" />

      {hint && (
        <p className="pointer-events-none absolute inset-x-0 top-[18%] text-center text-[13px] text-[#1f2633] md:text-[14px]">
          <span className="rounded-full bg-white/75 px-3 py-1 backdrop-blur-sm">{hint}</span>
        </p>
      )}

      <button
        type="button"
        onClick={toggleMute}
        aria-label={muted ? "Turn game sound on" : "Turn game sound off"}
        aria-pressed={!muted}
        className="absolute left-2 top-2 grid size-7 place-items-center rounded-full bg-white/60 text-[#1f2633] backdrop-blur-sm transition-colors hover:bg-white/90"
      >
        {muted ? <VolumeX aria-hidden className="size-3.5" /> : <Volume2 aria-hidden className="size-3.5" />}
      </button>

      <p role="status" className="sr-only">
        {state === "over" ? `Score ${result.score}. Best ${result.best}.` : ""}
      </p>
    </div>
  );
}
