/*
 * Pixel art for the footer game, drawn from text grids so it stays tiny and easy to edit.
 * Each character is one pixel; "." is transparent. Colours for the avatar come from Ashley's headshot
 * (public/images/about/portrait.jpg): auburn hair, warm skin, navy blazer, white shirt.
 */

const PALETTE: Record<string, string> = {
  // Avatar
  h: "#9a4a28", // hair
  H: "#c4703f", // hair highlight
  d: "#5e2a17", // hair shadow
  s: "#ecc4a6", // skin
  S: "#cf9474", // skin shadow
  e: "#2a1a14", // eyes
  c: "#e88a8a", // cheek
  m: "#b84a4a", // mouth
  g: "#e0b04a", // gold earring
  b: "#1f2633", // blazer
  B: "#34405a", // blazer highlight
  w: "#f6f3ee", // shirt
  p: "#2b2b38", // trousers
  k: "#141414", // shoes / bee stripes
  // Flowers
  P: "#f0509e", // pink petals (site accent)
  Q: "#c2307a", // petal shade
  Y: "#ffcc33", // yellow
  O: "#e8902a", // orange
  n: "#7a4a20", // sunflower centre
  R: "#8b4fd6", // purple petals
  r: "#b48ef0", // light purple
  D: "#5a2a9c", // deep purple outline
  G: "#3e9e46", // stem
  L: "#5cc25c", // leaf
  // Bee wings
  v: "#eaf6ff",
  V: "#a9d4ef",
  // Clouds
  C: "#ffffff",
  U: "#e4eef8",
};

// ── Avatar (16 wide, 21 tall standing), facing right ──
const HEAD = [
  ".....hhhhhh.....",
  "....hHHHhhhh....",
  "...hHhhhhhhhh...",
  "...hhhhhsssshh..",
  "..dhhhhsssssss..",
  "..dhhhsssessss..",
  "..dhhhgsssssss..",
  "..dhhhhsscsmss..",
  "..dhhhhhsssss...",
  "..ddhhhhbwSb....",
  "...dhhhbbwwbb...",
  "...ddhbbbwwbbb..",
  "....dhbbbbwbbsb.",
  ".....bbbbBbbb...",
  ".....bbbbbbbb...",
  ".....bbbbbbbb...",
];
const LEGS_A = ["......pppppp....", "......pp..pp....", ".....pp....pp...", ".....pp....pp...", "....kk.....kk..."];
const LEGS_B = ["......pppppp....", ".......pppp.....", ".......pp.pp....", "......pp..pp....", "......kk..kk...."];
const LEGS_JUMP = ["......pppppp....", ".....pppppppp...", ".....kk....kk...", "................", "................"];

const swap = (rows: string[], i: number, row: string) => rows.map((r, j) => (j === i ? row : r));

export const RUN_A = [...HEAD, ...LEGS_A];
export const RUN_B = [...HEAD, ...LEGS_B];
// Jumping: hair lifts a pixel at the back.
export const JUMP = [...swap(swap(HEAD, 9, "..dhhhhhbwSb...."), 10, "..ddhhhbbwwbb..."), ...LEGS_JUMP];
export const BLINK = [...swap(HEAD, 5, "..dhhhsssSssss.."), ...LEGS_A];
// Hit: wide eye and an "o" mouth.
export const HIT = [...swap(swap(HEAD, 5, "..dhhhssseesss.."), 7, "..dhhhhsscmmss.."), ...LEGS_A];

// Ducking (20 wide, 14 tall): crouched forward, hair swinging behind.
export const DUCK = [
  "........hhhhhh......",
  ".......hHHHhhhh.....",
  "......hHhhhhhhhh....",
  "....ddhhhhhhssssh...",
  "..dddhhhhhhssessss..",
  ".ddhhhhhhhgssssscs..",
  ".dhhhhhhhhhsssmss...",
  "..dhhhhhbbbwSss.....",
  "....bbbbbbbwwbb.....",
  "...bbbbbbbbbbbbb....",
  "...bbbbbbbbbbbbbs...",
  "....pppppppppp......",
  "...pp.......ppp.....",
  "..kk.........kk.....",
];

// ── Flowers (ground obstacles) ──
export const TULIP = [
  ".P.P.P.",
  ".PPPPP.",
  ".PQPPP.",
  ".PPPQP.",
  "..PPP..",
  "...G...",
  "...G.L.",
  ".L.GLL.",
  ".LLG...",
  "...G...",
  "...G...",
  "...G...",
];
export const SUNFLOWER = [
  "..Y.Y.Y..",
  ".YYYYYYY.",
  "YYOnnnOYY",
  ".YnnnnnY.",
  "YYnnnnnYY",
  ".YOnnnOY.",
  "YYYYYYYYY",
  "..Y.G.Y..",
  "....G....",
  "..LLG....",
  ".LLLG....",
  "....GLL..",
  "....GLLL.",
  "....G....",
  "....G....",
  "....G....",
];
// A bunch of three purple blooms, outlined in deep purple so it reads on both day and sunset skies.
export const LAVENDER = [
  ".DDD....DDD..",
  "DrrRD..DrrRD.",
  "DrRRD..DrRRD.",
  ".DRD.DDD.DRD.",
  "..G.DrrRD.G..",
  "..G.DrRRD.G..",
  "..G..DRD..G..",
  "..GL..G..LG..",
  ".LLG..G..G...",
  "...G.LG..G...",
  "...G..GL.G...",
  "...G..G..G...",
];

// ── Bee (air obstacle), facing left toward the runner ──
const BEE_BODY = ["..kYYkYYk..", ".ekYYkYYkY.", "kkkYYkYYkYk", ".kkYYkYYk..", "...kkkkk..."];
export const BEE_A = ["...vv.vv...", "..vVvvVv...", "...vvvvv...", ...BEE_BODY];
export const BEE_B = ["...........", "...........", "..vVvvVvv..", ...BEE_BODY];

export const CLOUD = [
  ".........CCCC...........",
  "......CCCCCCCCC.........",
  ".....CCCCCCCCCCC..CCC...",
  "..CCCCCCCCCCCCCCCCCCCCC.",
  ".CCCCCCCCCCCCCCCCCCCCCCC",
  "CCCCCCCCCCCCCCCCCCCCCCCC",
  ".UUUUUUUUUUUUUUUUUUUUUU.",
];
export const CLOUD_SMALL = ["....CCCC....", "..CCCCCCCC..", ".CCCCCCCCCCC", "CCCCCCCCCCCC", ".UUUUUUUUUU."];

export type Sprite = { canvas: HTMLCanvasElement; w: number; h: number };

/** Renders a grid to an offscreen canvas once; drawing it each frame is then a single drawImage. */
export function bake(rows: string[]): Sprite {
  const h = rows.length;
  const w = Math.max(...rows.map((r) => r.length));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  rows.forEach((row, y) =>
    Array.from(row).forEach((ch, x) => {
      const col = PALETTE[ch];
      if (!col) return;
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }),
  );
  return { canvas, w, h };
}

// ── 3×5 pixel font for the score (digits plus the few letters used) ──
const GLYPHS: Record<string, string> = {
  "0": "111101101101111",
  "1": "010110010010111",
  "2": "111001111100111",
  "3": "111001111001111",
  "4": "101101111001001",
  "5": "111100111001111",
  "6": "111100111101111",
  "7": "111001010010010",
  "8": "111101111101111",
  "9": "111101111001111",
  H: "101101111101101",
  I: "111010010010111",
  " ": "000000000000000",
};

/** Draws text in the 3×5 font with its top-left at (x, y); returns the width used. */
export function pixelText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string) {
  ctx.fillStyle = color;
  let cx = x;
  for (const ch of text) {
    const g = GLYPHS[ch];
    if (g) for (let i = 0; i < 15; i++) if (g[i] === "1") ctx.fillRect(cx + (i % 3), y + Math.floor(i / 3), 1, 1);
    cx += 4;
  }
  return cx - x;
}
