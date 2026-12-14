import { site } from "@/content/site";

/*
 * Canvas-drawn faces for the 3D name tag. Layout mirrors the 2D tag (components/home/name-tag.tsx) in
 * fractions of the card width, so both versions look like the same printed badge.
 *
 * Canvas width is chosen so the 600px dithered portrait is drawn ~1:1 (82% of the width), which keeps the
 * printer dots crisp instead of averaging them to grey.
 */

export const TEX_W = 732;
export const TEX_H = Math.round((TEX_W * 326) / 228);

const INK = "#151515";
const PAPER = "#fbfbf7";
const RADIUS = 12 * (TEX_W / 228);

/** A clickable area on the back, in UV space (0–1, v measured from the bottom like three.js). */
export type HitRegion = { id: "email" | "linkedin" | "resume"; u0: number; v0: number; u1: number; v1: number };

function fontFamily() {
  const v = getComputedStyle(document.documentElement).getPropertyValue("--font-altera-sans").trim();
  return v || "ui-sans-serif, system-ui, sans-serif";
}

export async function loadFonts() {
  const fam = fontFamily();
  await Promise.all([document.fonts.load(`800 40px ${fam}`), document.fonts.load(`400 40px ${fam}`)]);
  return fam;
}

export function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function card() {
  const canvas = document.createElement("canvas");
  canvas.width = TEX_W;
  canvas.height = TEX_H;
  const ctx = canvas.getContext("2d")!;
  // Rounded card shape; outside the corners stays transparent (the 3D body supplies the rounded edge).
  ctx.beginPath();
  ctx.roundRect(0, 0, TEX_W, TEX_H, RADIUS);
  ctx.clip();
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, TEX_W, TEX_H);
  // Faint printed grain: a fixed dot grid, like the 2D card stock.
  ctx.fillStyle = "rgba(0,0,0,0.035)";
  for (let y = 1; y < TEX_H; y += 7) for (let x = (y % 14 === 1 ? 1 : 4); x < TEX_W; x += 7) ctx.fillRect(x, y, 1.2, 1.2);
  // Punched slot under the clip.
  const sw = TEX_W * 0.22;
  const sh = TEX_H * 0.032;
  const sx = (TEX_W - sw) / 2;
  const sy = TEX_H * 0.045;
  ctx.fillStyle = "#d9d9d4";
  ctx.beginPath();
  ctx.roundRect(sx, sy, sw, sh, sh / 2);
  ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.beginPath();
  ctx.roundRect(sx, sy, sw, sh * 0.45, [sh / 2, sh / 2, 0, 0]);
  ctx.fill();
  return { canvas, ctx };
}

function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, tracking: number) {
  // Canvas letterSpacing support is uneven, so lay out tracked text by hand (centred on x).
  const widths = Array.from(text).map((ch) => ctx.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + tracking * (text.length - 1);
  let cx = x - total / 2;
  ctx.textAlign = "left";
  Array.from(text).forEach((ch, i) => {
    ctx.fillText(ch, cx, y);
    cx += widths[i] + tracking;
  });
}

export function drawFront(fam: string, portrait: HTMLImageElement) {
  const { canvas, ctx } = card();
  const W = TEX_W;
  ctx.fillStyle = INK;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  const nameSize = W * 0.115;
  ctx.font = `800 ${nameSize}px ${fam}`;
  const nameBase = W * 0.13 + nameSize * 0.8;
  ctx.fillText("Ashley Iattoni", W / 2, nameBase);

  const placeSize = W * 0.044;
  const placeBase = TEX_H - W * 0.07;
  // Title on two lines: "Product Designer &" / "Aspiring PM". titleBase is the first line's baseline.
  const titleSize = W * 0.092;
  const titleLead = titleSize * 1.02;
  const titleBase = placeBase - placeSize - W * 0.045 - titleLead;

  // Portrait box between the name and the title, object-fit: cover from the top.
  const boxW = W * 0.82;
  const boxX = (W - boxW) / 2;
  const boxY = nameBase + nameSize * 0.15 + W * 0.06;
  const boxH = titleBase - titleSize * 0.8 - W * 0.06 - boxY;
  const scale = Math.max(boxW / portrait.width, boxH / portrait.height);
  const srcW = boxW / scale;
  const srcH = boxH / scale;
  ctx.save();
  ctx.imageSmoothingEnabled = false; // keep the 1-bit dots hard
  ctx.globalCompositeOperation = "multiply";
  ctx.drawImage(portrait, (portrait.width - srcW) / 2, 0, srcW, srcH, boxX, boxY, boxW, boxH);
  ctx.restore();

  ctx.fillStyle = INK;
  ctx.font = `800 ${titleSize}px ${fam}`;
  ctx.fillText("Product Designer &", W / 2, titleBase);
  ctx.fillText("Aspiring PM", W / 2, titleBase + titleLead);

  ctx.font = `400 ${placeSize}px ${fam}`;
  ctx.fillStyle = "rgba(21,21,21,0.75)";
  spaced(ctx, "BERKELEY, CA", W / 2, placeBase, placeSize * 0.18);
  return canvas;
}

/** Deterministic barcode bars (widths 1–3), same as the 2D tag. */
function bars(seed: string) {
  return Array.from(seed.repeat(3)).map((ch, i) => ((ch.charCodeAt(0) * (i + 7)) % 3) + 1);
}

export function drawBack(fam: string, copied: boolean) {
  const { canvas, ctx } = card();
  const W = TEX_W;
  const padX = W * 0.09;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = INK;

  const h1 = W * 0.095;
  ctx.font = `800 ${h1}px ${fam}`;
  let y = W * 0.15 + h1 * 0.8;
  ctx.fillText("UC Berkeley", padX, y);

  const sub = W * 0.054;
  ctx.font = `400 ${sub}px ${fam}`;
  ctx.fillStyle = "rgba(21,21,21,0.8)";
  y += sub * 1.55;
  ctx.fillText("Cognitive Science + Data Science", padX, y);

  y += W * 0.07;
  ctx.strokeStyle = "rgba(21,21,21,0.3)";
  ctx.setLineDash([6, 6]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, y);
  ctx.lineTo(W - padX, y);
  ctx.stroke();
  ctx.setLineDash([]);

  const item = W * 0.056;
  const gap = item * 1.85;
  ctx.font = `400 ${item}px ${fam}`;
  ctx.fillStyle = INK;
  const regions: HitRegion[] = [];
  const rows: { id: HitRegion["id"]; text: string }[] = [
    { id: "email", text: copied ? "Copied ✓" : site.email },
    { id: "linkedin", text: "LinkedIn ↗" },
    { id: "resume", text: "Résumé ↗" },
  ];
  y += W * 0.07;
  for (const row of rows) {
    y += gap;
    ctx.fillText(row.text, padX, y);
    const w = Math.max(ctx.measureText(row.text).width, W * 0.3);
    // Generous hit box: a little padding around the text line.
    const top = y - item * 1.15;
    const bottom = y + item * 0.55;
    regions.push({ id: row.id, u0: (padX - 8) / W, u1: (padX + w + 8) / W, v0: 1 - bottom / TEX_H, v1: 1 - top / TEX_H });
  }

  // Barcode along the bottom.
  const barH = TEX_H * 0.13;
  const barY = TEX_H - W * 0.07 - barH;
  let bx = padX;
  const unit = W * 0.0055;
  for (const w of bars("ASHLEYIATTONI")) {
    ctx.fillRect(bx, barY, w * unit, barH);
    bx += w * unit + W * 0.012;
    if (bx > W - padX) break;
  }

  ctx.font = `400 ${W * 0.036}px ${fam}`;
  ctx.fillStyle = "rgba(21,21,21,0.5)";
  ctx.textAlign = "right";
  ctx.fillText("Click to flip back", W - padX, barY - W * 0.045);
  return { canvas, regions };
}
