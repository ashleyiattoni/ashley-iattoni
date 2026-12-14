import { sfx } from "./sound";
import {
  BEE_A,
  BEE_B,
  BLINK,
  CLOUD,
  CLOUD_SMALL,
  LAVENDER,
  DUCK,
  HIT,
  JUMP,
  RUN_A,
  RUN_B,
  SUNFLOWER,
  TULIP,
  bake,
  pixelText,
  type Sprite,
} from "./sprites";

/*
 * Endless runner in an 80-pixel-tall world. Logic runs at a fixed 60 Hz; the canvas is drawn at an
 * integer multiple of the world size and scaled with image-rendering: pixelated, so pixels stay square.
 */

export type GameState = "idle" | "running" | "paused" | "over";
export type GameEvents = { onState: (state: GameState, score: number, best: number) => void };

const H = 80;
const GROUND = 66; // top of the grass
const PLAYER_X = 22;
const GRAVITY = 1100; // px/s²
const JUMP_V = 265; // px/s → ~32px high
const JUMP_CUT = 120; // releasing early caps the rise here (short hop)
const START_SPEED = 120;
const MAX_SPEED = 330;
const BUFFER = 0.08; // s: jump pressed slightly before landing still counts
const COYOTE = 0.08; // s: jump just after leaving the ground still counts
const BEST_KEY = "footer-game-best";

type Obstacle = { kind: "flower" | "bee"; sprite: Sprite; x: number; y: number; bob: number };
type Cloud = { x: number; y: number; big: boolean; layer: 0 | 1 };

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => {
  const A = hex(a);
  const B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`;
};
// Sky keyframes over one cycle: [top, bottom, hills]
const SKY: [number, string, string, string][] = [
  [0, "#8fd3ff", "#d8f1ff", "#a6dd8f"],
  [0.45, "#8fd3ff", "#d8f1ff", "#a6dd8f"],
  [0.6, "#7fb8f0", "#ffc98a", "#b9d58a"],
  [0.8, "#f78fb3", "#ffd2a6", "#d9a0b8"],
  [0.9, "#f78fb3", "#ffd2a6", "#d9a0b8"],
  [1, "#8fd3ff", "#d8f1ff", "#a6dd8f"],
];
const CYCLE = 1600; // score points per day → sunset → day loop

function skyAt(score: number) {
  const t = (score % CYCLE) / CYCLE;
  let i = 0;
  while (i < SKY.length - 2 && t > SKY[i + 1][0]) i++;
  const [t0, a0, b0, c0] = SKY[i];
  const [t1, a1, b1, c1] = SKY[i + 1];
  const k = (t - t0) / (t1 - t0 || 1);
  return { top: mix(a0, a1, k), bottom: mix(b0, b1, k), hills: mix(c0, c1, k) };
}

/** Cheap deterministic noise for grass blades and pebbles, so the ground pattern scrolls without storage. */
const hash = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

export function createGame(canvas: HTMLCanvasElement, events: GameEvents, opts: { reducedMotion: boolean }) {
  const ctx = canvas.getContext("2d")!;
  const art = {
    runA: bake(RUN_A),
    runB: bake(RUN_B),
    jump: bake(JUMP),
    blink: bake(BLINK),
    hit: bake(HIT),
    duck: bake(DUCK),
    flowers: [bake(TULIP), bake(SUNFLOWER), bake(LAVENDER)],
    beeA: bake(BEE_A),
    beeB: bake(BEE_B),
    cloud: bake(CLOUD),
    cloudSmall: bake(CLOUD_SMALL),
  };

  let W = 240; // world width, set from the stage's aspect ratio
  let scale = 1;
  let state: GameState = "idle";
  let muted = true;
  let best = 0;
  try {
    best = Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {}

  // Run state
  let y = 0; // player height above ground (px, up is positive)
  let vy = 0;
  let onGround = true;
  let sinceGround = 0;
  let jumpBuffered = -1;
  let jumpHeld = false;
  let fullJump = false; // taps can't be "held", so their jumps skip the short-hop cut
  let ducking = false;
  let speed = START_SPEED;
  let distance = 0;
  let score = 0;
  let flash = 0;
  let nextGap = 0;
  let time = 0;
  let obstacles: Obstacle[] = [];
  const clouds: Cloud[] = [];

  const seedClouds = () => {
    clouds.length = 0;
    for (let i = 0; i < 7; i++)
      clouds.push({ x: Math.random() * (W + 60), y: 5 + Math.random() * 22, big: Math.random() > 0.45, layer: (i % 2) as 0 | 1 });
  };

  const emit = () => events.onState(state, Math.floor(score), best);

  const reset = () => {
    y = vy = 0;
    onGround = true;
    sinceGround = 0;
    jumpBuffered = -1;
    ducking = false;
    speed = START_SPEED;
    distance = score = 0;
    flash = 0;
    obstacles = [];
    nextGap = W * 0.6;
  };

  const spawn = () => {
    // Bees join after 150 points; low bees (jump over) after 400.
    const beeChance = score < 150 ? 0 : Math.min(0.4, 0.2 + score / 3000);
    if (Math.random() < beeChance) {
      const low = score > 400 && Math.random() < 0.3;
      const s = art.beeA;
      // High bee: hits a standing runner (head at GROUND-20) but clears a ducking one (GROUND-13) by ~3px,
      // even at the bottom of its bob. Low bee sits at shin height: jump it.
      const top = low ? GROUND - 12 : GROUND - 23;
      obstacles.push({ kind: "bee", sprite: s, x: W + 4, y: top, bob: Math.random() * 6 });
    } else {
      const s = art.flowers[Math.floor(Math.random() * art.flowers.length)];
      obstacles.push({ kind: "flower", sprite: s, x: W + 4, y: GROUND - s.h + 1, bob: 0 });
    }
    // Always leave room to land and jump again: the gap scales with speed × airtime.
    const airtime = (2 * JUMP_V) / GRAVITY;
    nextGap = speed * airtime + 40 + Math.random() * (90 + speed * 0.5);
  };

  const playerBox = () => {
    const s = ducking && onGround ? art.duck : art.runA;
    const top = GROUND - y - s.h + 1;
    // Inset hitboxes so near misses feel fair.
    return { x0: PLAYER_X + 3, x1: PLAYER_X + s.w - 3, y0: top + 2, y1: GROUND - y };
  };

  const hitTest = (o: Obstacle) => {
    const p = playerBox();
    const by = o.kind === "bee" ? o.y + Math.sin(o.bob) * 1.5 : o.y;
    const ox0 = o.x + 1;
    const ox1 = o.x + o.sprite.w - 1;
    const oy0 = by + 1;
    const oy1 = by + o.sprite.h - 1;
    return p.x0 < ox1 && p.x1 > ox0 && p.y0 < oy1 && p.y1 > oy0;
  };

  const step = (dt: number) => {
    time += dt;
    const drift = opts.reducedMotion && state !== "running" ? 0 : state === "running" ? speed : 6;
    for (const c of clouds) {
      c.x -= drift * (c.layer ? 0.25 : 0.1) * dt;
      if (c.x < -30) {
        c.x = W + Math.random() * 40;
        c.y = 5 + Math.random() * 22;
      }
    }
    if (state !== "running") return;

    speed = Math.min(MAX_SPEED, speed + 5 * dt);
    distance += speed * dt;
    const prev = Math.floor(score / 100);
    score = distance / 10;
    if (Math.floor(score / 100) > prev) {
      flash = 0.6;
      if (!muted) sfx.milestone();
    }
    flash = Math.max(0, flash - dt);

    // Jump with buffer and coyote time.
    if (onGround) sinceGround = 0;
    else sinceGround += dt;
    if (jumpBuffered >= 0) jumpBuffered += dt;
    if (jumpBuffered > BUFFER) {
      jumpBuffered = -1; // a press that never turned into a jump expires
      if (onGround) fullJump = false;
    }
    if (jumpBuffered >= 0 && jumpBuffered <= BUFFER && sinceGround <= COYOTE && vy <= 0 && !ducking) {
      vy = JUMP_V;
      onGround = false;
      sinceGround = COYOTE + 1;
      jumpBuffered = -1;
      if (!muted) sfx.jump();
    }
    if (!onGround) {
      if (!jumpHeld && !fullJump && vy > JUMP_CUT) vy = JUMP_CUT;
      vy -= GRAVITY * (ducking ? 3 : 1) * dt; // ducking mid-air fast-falls
      y += vy * dt;
      if (y <= 0) {
        y = 0;
        vy = 0;
        onGround = true;
        fullJump = false;
      }
    }

    nextGap -= speed * dt;
    if (nextGap <= 0) spawn();
    for (const o of obstacles) {
      o.x -= speed * dt;
      if (o.kind === "bee") o.bob += dt * 6;
    }
    obstacles = obstacles.filter((o) => o.x > -30);

    if (obstacles.some(hitTest)) {
      state = "over";
      if (!muted) sfx.hit();
      if (Math.floor(score) > best) {
        best = Math.floor(score);
        try {
          localStorage.setItem(BEST_KEY, String(best));
        } catch {}
      }
      emit();
    }
  };

  const draw = () => {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.imageSmoothingEnabled = false;
    const sky = skyAt(score);

    // Sky in 4px bands for a retro gradient.
    for (let by = 0; by < GROUND; by += 4) {
      ctx.fillStyle = mix(rgbHex(sky.top), rgbHex(sky.bottom), by / GROUND);
      ctx.fillRect(0, by, W, 4);
    }
    // Far clouds, hills, near clouds.
    for (const c of clouds) if (c.layer === 0) ctx.drawImage((c.big ? art.cloud : art.cloudSmall).canvas, Math.round(c.x), Math.round(c.y));
    ctx.fillStyle = sky.hills;
    const hillOff = distance * 0.15;
    for (let x = 0; x < W; x++) {
      const wx = x + hillOff;
      const hh = 8 + Math.sin(wx / 37) * 4 + Math.sin(wx / 13 + 2) * 2;
      ctx.fillRect(x, GROUND - Math.round(hh), 1, Math.round(hh));
    }
    ctx.globalAlpha = 0.95;
    for (const c of clouds) if (c.layer === 1) ctx.drawImage((c.big ? art.cloud : art.cloudSmall).canvas, Math.round(c.x), Math.round(c.y));
    ctx.globalAlpha = 1;

    // Ground: grass with blades, then dirt with pebbles, scrolling with the run.
    const off = Math.floor(distance);
    ctx.fillStyle = "#a8744a";
    ctx.fillRect(0, GROUND + 4, W, H - GROUND - 4);
    ctx.fillStyle = "#5cc25c";
    ctx.fillRect(0, GROUND, W, 3);
    ctx.fillStyle = "#3e9e46";
    ctx.fillRect(0, GROUND + 3, W, 1);
    for (let x = 0; x < W; x++) {
      const wx = x + off;
      const r = hash(wx);
      if (r > 0.55) {
        ctx.fillStyle = r > 0.85 ? "#3e9e46" : "#5cc25c";
        ctx.fillRect(x, GROUND - (r > 0.8 ? 2 : 1), 1, r > 0.8 ? 2 : 1);
      }
      const q = hash(wx + 999);
      if (q > 0.93) {
        ctx.fillStyle = q > 0.97 ? "#8a5a36" : "#c48f62";
        ctx.fillRect(x, GROUND + 6 + Math.floor(hash(wx + 77) * (H - GROUND - 8)), 2, 1);
      }
    }

    // Obstacles
    for (const o of obstacles) {
      const s = o.kind === "bee" ? (Math.floor(time * 12) % 2 ? art.beeA : art.beeB) : o.sprite;
      const by = o.kind === "bee" ? o.y + Math.round(Math.sin(o.bob) * 1.5) : o.y;
      ctx.drawImage(s.canvas, Math.round(o.x), by);
    }

    // Player
    let p: Sprite;
    if (state === "over") p = art.hit;
    else if (state === "idle") p = time % 3.2 < 0.15 ? art.blink : art.runA;
    else if (!onGround) p = art.jump;
    else if (ducking) p = art.duck;
    else p = Math.floor(distance / 14) % 2 ? art.runB : art.runA;
    const bounce = state === "running" && onGround && !ducking && Math.floor(distance / 14) % 2 ? 1 : 0;
    ctx.drawImage(p.canvas, PLAYER_X, Math.round(GROUND - y - p.h + 1 - bounce));

    // Score (top right) and best.
    const pad = (n: number) => String(n).padStart(5, "0");
    const shown = Math.floor(score);
    const ink = "#1f2633";
    if (best > 0) pixelText(ctx, `HI ${pad(best)}`, W - 62, 5, "rgba(31,38,51,0.55)");
    if (!(flash > 0 && Math.floor(flash * 10) % 2)) pixelText(ctx, pad(shown), W - 23, 5, ink);
  };

  // ── Loop ──
  let raf = 0;
  let last = 0;
  let acc = 0;
  let visible = true;
  const frame = (now: number) => {
    raf = 0;
    acc += Math.min((now - last) / 1000, 0.1);
    last = now;
    while (acc >= 1 / 60) {
      step(1 / 60);
      acc -= 1 / 60;
    }
    draw();
    loop();
  };
  // Runs while playing; in idle only for the slow cloud drift (unless reduced motion); never off screen.
  function loop() {
    const animate = state === "running" || (state === "idle" && !opts.reducedMotion);
    if (!raf && animate && visible && !document.hidden) {
      raf = requestAnimationFrame((t) => {
        if (!last) last = t;
        frame(t);
      });
    }
  }
  const kick = () => {
    last = performance.now();
    acc = 0;
    loop();
  };

  const pause = () => {
    if (state === "running") {
      state = "paused";
      jumpHeld = false;
      ducking = false;
      draw();
      emit();
    }
  };
  const onVisibility = () => (document.hidden ? pause() : kick());
  document.addEventListener("visibilitychange", onVisibility);

  const start = () => {
    if (state === "idle" || state === "over") reset();
    state = "running";
    emit();
    kick();
  };

  const api = {
    resize(cssW: number, cssH: number) {
      const dpr = window.devicePixelRatio || 1;
      scale = Math.max(1, Math.round((cssH * dpr) / H));
      W = Math.max(160, Math.round((H * cssW) / cssH)); // square pixels: width follows the stage
      canvas.width = W * scale;
      canvas.height = H * scale;
      if (!clouds.length) seedClouds();
      if (state === "idle" || state === "over") nextGap = W * 0.6;
      draw();
    },
    /** Primary action: start / restart / resume, or jump while running. */
    jumpDown(full = false) {
      if (state !== "running") return start();
      jumpHeld = true;
      if (full) fullJump = true;
      jumpBuffered = 0;
    },
    jumpUp() {
      jumpHeld = false;
    },
    duck(on: boolean) {
      if (state !== "running") return;
      if (on && !ducking && !muted) sfx.duck();
      ducking = on;
    },
    setVisible(v: boolean) {
      visible = v;
      if (!v) pause();
      else kick();
    },
    setMuted(m: boolean) {
      muted = m;
      if (!m) sfx.unlock();
    },
    getState: () => state,
    dispose() {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
    },
  };
  reset();
  emit();
  return api;
}

function rgbHex(rgb: string) {
  const [r, g, b] = rgb.match(/\d+/g)!.map(Number);
  return "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
}
