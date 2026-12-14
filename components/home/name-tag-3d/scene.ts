import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { site } from "@/content/site";
import { drawBack, drawFront, loadFonts, loadImage, type HitRegion } from "./textures";

/*
 * Real-3D retractable badge reel (desktop only; the 2D tag covers everything else).
 *
 * World units are CSS pixels: the camera distance is chosen so that at z = 0 one unit is exactly one CSS
 * pixel of the hero, with y pointing up. That lets the DOM layout (reel position, tag width) drive the
 * scene directly.
 *
 * Physics is a small hand-rolled sim instead of a physics engine:
 *  - the slot (where the cord meets the card) is a point mass on an elastic cord: tension only when the
 *    cord is longer than its unstretched length, so it hangs, swings like a pendulum, and snaps back
 *    toward the reel when pulled;
 *  - the card is a rigid pendulum about the slot: roll follows the effective gravity (gravity minus the
 *    slot's acceleration), twist springs toward 0 or π (the flip) and is kicked by sideways yanks.
 */

export type Layout = {
  /** Reel centre, in section CSS px. */
  anchorX: number;
  anchorY: number;
  /** Resting cord length (reel centre to slot), CSS px. */
  cord: number;
  /** Card width, CSS px. */
  width: number;
};

export type SceneApi = {
  setLayout: (l: Layout) => void;
  flip: () => void;
  tug: (dx: number, dy: number) => void;
  dispose: () => void;
};

type Options = {
  section: HTMLElement;
  canvas: HTMLCanvasElement;
  layout: Layout;
  onFlip: (flipped: boolean) => void;
  onInteract: () => void;
  onReady: () => void;
};

const G = 2600; // px/s²
const STEP = 1 / 120;
const CLICK_SLOP = 5;
const ASPECT = 326 / 228;
const DEPTH = 4;
const FOV = 20;
const HOVER_TILT = 0.15; // ≈8.5°

/**
 * A small dark "photo studio" used only as a reflection map: near-black walls with a few soft light
 * strips placed off to the sides, so reflections appear as bright streaks rather than an overall haze.
 */
function studio() {
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.MeshBasicMaterial({ color: 0x0c0c0c, side: THREE.BackSide })));
  // Strips sit just outside the direction a card facing the viewer reflects (≈ straight back at the
  // camera), so the card is clean at rest and a tilt of a few degrees swings a streak across it.
  // Angles in degrees: azimuth (+ right) and elevation (+ up), as seen from the card.
  const strip = (w: number, h: number, az: number, el: number, brightness: number) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color().setScalar(brightness), side: THREE.DoubleSide }),
    );
    const a = THREE.MathUtils.degToRad(az);
    const e = THREE.MathUtils.degToRad(el);
    m.position.set(6 * Math.sin(a) * Math.cos(e), 6 * Math.sin(e), 6 * Math.cos(a) * Math.cos(e));
    m.lookAt(0, 0, 0);
    env.add(m);
  };
  // Thin (≈2–3°) compared with the ≈7–10° the card spans, so only a band of the card catches each one
  // and it reads as a streak sliding across, not the whole card fading.
  strip(9, 0.28, 0, 17, 16); // long strip above
  strip(0.22, 9, -12, 0, 14); // tall strip to the left
  strip(0.3, 9, 24, 0, 12); // tall strip to the right
  strip(9, 0.5, 0, -20, 6); // dimmer strip below
  return env;
}

/** Card body: a rounded rectangle extruded to the card's thickness, with a soft bevel on the edge. */
function roundedSlab(w: number, h: number, r: number, depth: number) {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  const bevel = 0.8;
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.6,
    bevelSegments: 2,
    curveSegments: 10,
  });
  geo.translate(0, 0, -(depth - bevel * 2) / 2);
  return geo;
}

export async function createNameTagScene(opts: Options): Promise<SceneApi> {
  const { section, canvas, onFlip, onInteract, onReady } = opts;
  let layout = opts.layout;

  // ── Assets first, so nothing renders half-drawn. ──
  const [fam, portrait] = await Promise.all([loadFonts(), loadImage("/images/home/nametag-portrait.png")]);

  // ── Renderer / scene / camera ──
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = studio();
  const envTex = pmrem.fromScene(envScene, 0.02).texture;
  // Reflections are assigned per material (envMap), never scene-wide: the studio is dark straight ahead,
  // so a card facing the viewer reflects almost nothing and the ink stays black. Tilting it swings the
  // reflection onto one of the bright strips, which reads as gloss sliding across the laminate.

  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 10000);
  scene.add(new THREE.AmbientLight(0xffffff, 1.55));
  const key = new THREE.DirectionalLight(0xffffff, 1.8);
  scene.add(key, key.target);

  // Soft contact shadow: a blurred card-shaped blob behind the card that follows it, rotates with its
  // swing and narrows to a sliver when the card is edge-on. (A shadow-mapped shadow read as a hard grey
  // slab sliding out beside the card when it turned.)
  const shadowTex = (() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = Math.round(256 * ASPECT);
    const g = c.getContext("2d")!;
    g.filter = "blur(22px)";
    g.fillStyle = "rgba(0,0,0,0.2)";
    g.beginPath();
    g.roundRect(48, 48, c.width - 96, c.height - 96, 24);
    g.fill();
    return new THREE.CanvasTexture(c);
  })();
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
  );
  shadow.renderOrder = -1;
  scene.add(shadow);

  // ── Reel ──
  const metal = new THREE.MeshStandardMaterial({ color: 0x8c8c8c, metalness: 0.85, roughness: 0.35, envMap: envTex, envMapIntensity: 0.8 });
  const reel = new THREE.Group();
  const housing = new THREE.Mesh(
    new THREE.CylinderGeometry(20, 20, 12, 48),
    new THREE.MeshStandardMaterial({ color: 0x1c1c1c, metalness: 0.6, roughness: 0.35, envMap: envTex }),
  );
  housing.rotation.x = Math.PI / 2;
  const spoolTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i % 2 ? "#454545" : "#2a2a2a";
      g.beginPath();
      g.moveTo(64, 64);
      g.arc(64, 64, 64, (i * Math.PI) / 2, ((i + 1) * Math.PI) / 2);
      g.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const spool = new THREE.Mesh(new THREE.CircleGeometry(12, 40), new THREE.MeshStandardMaterial({ map: spoolTex, roughness: 0.5 }));
  spool.position.z = 6.2;
  const dot = new THREE.Mesh(
    new THREE.CircleGeometry(3.2, 24),
    new THREE.MeshBasicMaterial({ color: 0xf0509e }),
  );
  dot.position.z = 6.4;
  const strap = new THREE.Mesh(new THREE.BoxGeometry(6, 1, 4), metal);
  reel.add(housing, spool, dot, strap);
  scene.add(reel);

  // ── Cord ──
  const cordGeom = new LineGeometry();
  cordGeom.setPositions([0, 0, 0, 0, -1, 0]);
  const cordMat = new LineMaterial({ color: 0x1f1f1f, linewidth: 1.6, worldUnits: false });
  const cordLine = new Line2(cordGeom, cordMat);
  scene.add(cordLine);

  // ── Card (pivot at the slot) ──
  const pivot = new THREE.Group();
  pivot.rotation.order = "ZXY"; // twist about the card's own vertical axis, then pitch, then roll in-plane
  scene.add(pivot);

  // Glossy laminated card: a mirror-smooth clearcoat over the printed paper, a hint of iridescence at
  // grazing angles (the rainbow edge new laminate has), and the studio reflections above.
  // specularIntensity 0: the paper layer itself reflects nothing (its rough, blurry reflection smeared
  // the strips into a grey haze over the ink); only the sharp laminate layer on top does.
  const gloss = {
    specularIntensity: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    envMap: envTex,
    envMapIntensity: 1,
  };
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: 0xe8e6de, roughness: 0.5, ...gloss });
  const faceMat = (tex: THREE.Texture) =>
    new THREE.MeshPhysicalMaterial({ map: tex, transparent: true, alphaTest: 0.5, roughness: 0.45, ...gloss });
  const makeTex = (c: HTMLCanvasElement) => {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  };

  const frontTex = makeTex(drawFront(fam, portrait));
  let backDrawn = drawBack(fam, false);
  const backTex = makeTex(backDrawn.canvas);
  let regions: HitRegion[] = backDrawn.regions;

  const card = new THREE.Group();
  pivot.add(card);
  let body: THREE.Mesh, front: THREE.Mesh, back: THREE.Mesh, clip: THREE.Mesh;
  const frontMat = faceMat(frontTex);
  const backMat = faceMat(backTex);

  const buildCard = () => {
    card.clear();
    const w = layout.width;
    const h = w * ASPECT;
    body = new THREE.Mesh(roundedSlab(w, h, 12 * (w / 228), DEPTH), bodyMat);
    front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), frontMat);
    front.position.z = DEPTH / 2 + 0.05;
    back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), backMat);
    back.rotation.y = Math.PI;
    back.position.z = -DEPTH / 2 - 0.05;
    clip = new THREE.Mesh(new RoundedBoxGeometry(16, 22, 6, 2, 3), metal);
    // Slot sits near the top edge: card centre hangs below the pivot.
    const slotFromTop = h * 0.06;
    card.position.y = -(h / 2 - slotFromTop);
    clip.position.set(0, h / 2 - slotFromTop + 4, 0);
    card.add(body, front, back, clip);
    shadow.scale.set(w * 1.3, h * 1.3, 1);
  };
  buildCard();

  // ── Sizing ──
  let W = 1;
  let H = 1;
  const resize = () => {
    W = section.clientWidth;
    H = section.clientHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.position.set(0, 0, H / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2)));
    camera.near = camera.position.z - 1500;
    camera.far = camera.position.z + 1500;
    camera.updateProjectionMatrix();
    cordMat.resolution.set(W, H);
    key.position.set(W * 0.25, H * 0.6, 900);
    key.target.position.set(0, 0, 0);
  };
  const toWorld = (sx: number, sy: number) => new THREE.Vector2(sx - W / 2, H / 2 - sy);

  // ── Simulation state (world px) ──
  const anchor = new THREE.Vector2();
  const P = new THREE.Vector2(); // slot position
  const V = new THREE.Vector2();
  const prevV = new THREE.Vector2();
  const acc = new THREE.Vector2(); // smoothed slot acceleration
  let roll = 0,
    rollV = 0,
    pitch = 0,
    pitchV = 0,
    twist = 0,
    twistV = 0;
  let flipped = false;
  // Hover tilt targets (radians): the card leans away from the cursor, like pressing on a corner.
  let hoverTwist = 0;
  let hoverPitch = 0;
  let k = 60; // cord stiffness (per unit mass)
  let L0 = 0; // unstretched cord length

  const applyLayout = (first: boolean) => {
    const a = toWorld(layout.anchorX, layout.anchorY);
    anchor.copy(a);
    // Hang at exactly `cord` below the reel: tension k·(cord − L0) balances gravity.
    const sag = Math.min(layout.cord * 0.5, 45);
    k = G / sag;
    L0 = layout.cord - sag;
    reel.position.set(anchor.x, anchor.y, 0);
    strap.scale.y = Math.max(1, H / 2 - anchor.y);
    strap.position.y = (H / 2 - anchor.y) / 2 + 6;
    if (first) {
      // Entrance: start tucked under the reel and let it unreel.
      P.set(anchor.x, anchor.y - 26);
      V.set(0, 0);
    }
  };

  // ── Interaction ──
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let drag: null | { offset: THREE.Vector2; startX: number; startY: number; moved: boolean; last: THREE.Vector2; lastT: number } = null;
  let interacted = false;

  const pointerTo = (e: PointerEvent) => {
    const r = section.getBoundingClientRect();
    const sx = e.clientX - r.left;
    const sy = e.clientY - r.top;
    ndc.set((sx / r.width) * 2 - 1, -(sy / r.height) * 2 + 1);
    return toWorld(sx, sy);
  };
  const hit = () => {
    raycaster.setFromCamera(ndc, camera);
    return raycaster.intersectObjects([front, back, body, clip], false)[0];
  };
  const regionAt = (h: THREE.Intersection | undefined) => {
    if (!flipped || !h || h.object !== back || !h.uv) return null;
    return regions.find((r) => h.uv!.x >= r.u0 && h.uv!.x <= r.u1 && h.uv!.y >= r.v0 && h.uv!.y <= r.v1) ?? null;
  };

  let copiedTimer = 0;
  const redrawBack = (copied: boolean) => {
    backDrawn = drawBack(fam, copied);
    regions = backDrawn.regions;
    backTex.image = backDrawn.canvas;
    backTex.needsUpdate = true;
    wake();
  };
  const activate = (id: HitRegion["id"]) => {
    if (id === "email") {
      navigator.clipboard?.writeText(site.email).then(() => {
        redrawBack(true);
        window.clearTimeout(copiedTimer);
        copiedTimer = window.setTimeout(() => redrawBack(false), 1800);
      }, () => {});
    } else {
      window.open(id === "linkedin" ? site.linkedin : site.resume, "_blank", "noopener,noreferrer");
    }
  };

  const setFlipped = (f: boolean) => {
    flipped = f;
    onFlip(f);
    wake();
  };
  const touch = () => {
    if (!interacted) {
      interacted = true;
      onInteract();
    }
  };

  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const w = pointerTo(e);
    if (!hit()) return;
    e.preventDefault(); // no text selection while grabbing the card
    hoverTwist = hoverPitch = 0;
    drag = { offset: P.clone().sub(w), startX: e.clientX, startY: e.clientY, moved: false, last: P.clone(), lastT: performance.now() };
    section.style.cursor = "grabbing";
    wake();
  };
  const onMove = (e: PointerEvent) => {
    const w = pointerTo(e);
    if (!drag) {
      const h = hit();
      section.style.cursor = h ? (regionAt(h) ? "pointer" : "grab") : "";
      const centre = card.getWorldPosition(new THREE.Vector3());
      const nx = h ? THREE.MathUtils.clamp((h.point.x - centre.x) / (layout.width / 2), -1, 1) : 0;
      const ny = h ? THREE.MathUtils.clamp((h.point.y - centre.y) / ((layout.width * ASPECT) / 2), -1, 1) : 0;
      const tw = nx * HOVER_TILT * (flipped ? -1 : 1);
      const tp = -ny * HOVER_TILT;
      if (tw !== hoverTwist || tp !== hoverPitch) {
        hoverTwist = tw;
        hoverPitch = tp;
        wake();
      }
      return;
    }
    if (!drag.moved && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < CLICK_SLOP) return;
    if (!drag.moved) {
      drag.moved = true;
      touch();
    }
    const target = w.add(drag.offset);
    // Keep the card inside the hero, with a little rubber band past the edges.
    const h = layout.width * ASPECT;
    const lo = new THREE.Vector2(-W / 2 + layout.width / 2, -H / 2 + h);
    const hi = new THREE.Vector2(W / 2 - layout.width / 2, anchor.y - 26);
    const soft = (v: number, a: number, b: number) => (v < a ? a + (v - a) * 0.15 : v > b ? b + (v - b) * 0.15 : v);
    target.set(soft(target.x, lo.x, hi.x), soft(target.y, lo.y, hi.y));
    const now = performance.now();
    const dt = Math.max(1, now - drag.lastT) / 1000;
    V.copy(target).sub(drag.last).divideScalar(dt).clampLength(0, 6000);
    drag.last.copy(target);
    drag.lastT = now;
    P.copy(target);
    wake();
  };
  const onUp = (e: PointerEvent) => {
    if (!drag) return;
    const wasDrag = drag.moved;
    drag = null;
    section.style.cursor = "";
    if (wasDrag) return; // velocity carries over; the cord reels it back in
    pointerTo(e);
    const h = hit();
    const region = regionAt(h);
    touch();
    if (region) activate(region.id);
    else if (h) setFlipped(!flipped);
  };
  section.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);

  // ── Physics step ──
  const step = (dt: number) => {
    if (!drag) {
      const d = P.clone().sub(anchor);
      const len = Math.max(d.length(), 0.0001);
      const dir = d.divideScalar(len);
      // Elastic cord: pulls toward the reel only when stretched past L0, with damping along the cord.
      const stretch = len - L0;
      const along = V.dot(dir);
      const tension = stretch > 0 ? k * stretch + 2 * 0.3 * Math.sqrt(k) * along : 0;
      V.x += (-dir.x * tension) * dt;
      V.y += (-dir.y * tension - G) * dt;
      V.multiplyScalar(Math.exp(-0.9 * dt)); // air drag
      P.addScaledVector(V, dt);
      // The reel housing stops the card from riding over the top.
      if (P.y > anchor.y - 26) {
        P.y = anchor.y - 26;
        if (V.y > 0) V.y *= -0.25;
      }
    }

    // Slot acceleration (smoothed) drives the card's swing.
    const a = V.clone().sub(prevV).divideScalar(dt);
    prevV.copy(V);
    acc.lerp(a.clampLength(0, 30000), 0.25);

    // Roll: align with effective gravity (gravity minus slot acceleration). Pendulum about the slot.
    const gx = -acc.x;
    const gy = -G - acc.y;
    const target = Math.atan2(gx, -gy); // 0 when hanging straight down
    const gMag = Math.hypot(gx, gy);
    const lc = layout.width * ASPECT * 0.45;
    rollV += (-(gMag / lc) * Math.sin(roll - target) - 3.6 * rollV) * dt;
    roll += rollV * dt;

    // Pitch: vertical yanks tip the card toward or away from the viewer, then it settles.
    pitchV += (-26 * (pitch - hoverPitch) - 3.2 * pitchV + acc.y * 0.00045) * dt;
    pitch += pitchV * dt;

    // Twist: springs to 0 or π (flip); sideways yanks kick it into depth.
    const twistTarget = (flipped ? Math.PI : 0) + hoverTwist;
    twistV += (-34 * (twist - twistTarget) - 4.2 * twistV + acc.x * 0.0011) * dt;
    twist += twistV * dt;
  };

  const sync = () => {
    pivot.position.set(P.x, P.y, 0);
    pivot.rotation.set(pitch, twist, roll);
    // Shadow: under the card's centre, nudged down-left (light is upper right), swung with the roll.
    const cy = card.position.y;
    shadow.position.set(P.x - cy * Math.sin(roll) - 6, P.y + cy * Math.cos(roll) - 12, -20);
    shadow.rotation.z = roll;
    shadow.scale.x = layout.width * 1.3 * Math.max(0.15, Math.abs(Math.cos(twist)));
    (shadow.material as THREE.MeshBasicMaterial).opacity = 1 - Math.min(0.4, Math.abs(pitch) * 1.5);
    cordGeom.setPositions([anchor.x, anchor.y, 0, P.x, P.y, 0]);
    cordLine.computeLineDistances();
    spool.rotation.z = -P.distanceTo(anchor) * 0.04;
  };

  const atRest = () =>
    !drag &&
    Math.abs(P.distanceTo(anchor) - layout.cord) < 0.5 &&
    V.length() < 1.5 &&
    acc.length() < 20 &&
    Math.abs(rollV) + Math.abs(pitchV) + Math.abs(twistV) < 0.004 &&
    Math.abs(roll) + Math.abs(pitch - hoverPitch) < 0.002 &&
    Math.abs(twist - (flipped ? Math.PI : 0) - hoverTwist) < 0.002;

  // ── Loop: runs only while something is moving, the hero is on screen and the tab is visible. ──
  let raf = 0;
  let last = 0;
  let accum = 0;
  let onScreen = true;
  const frame = (now: number) => {
    raf = 0;
    accum += Math.min((now - last) / 1000, 1 / 20);
    last = now;
    while (accum >= STEP) {
      step(STEP);
      accum -= STEP;
    }
    sync();
    renderer.render(scene, camera);
    if (!atRest()) wake();
  };
  function wake() {
    if (!raf && onScreen && !document.hidden) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) wake();
  });
  io.observe(section);
  const onVisibility = () => wake();
  document.addEventListener("visibilitychange", onVisibility);
  const ro = new ResizeObserver(() => {
    resize();
    applyLayout(false);
    wake();
  });
  ro.observe(section);

  resize();
  applyLayout(true);
  sync();
  renderer.render(scene, camera);
  onReady();
  wake();

  return {
    setLayout(l) {
      const widthChanged = l.width !== layout.width;
      layout = l;
      if (widthChanged) buildCard();
      applyLayout(false);
      wake();
    },
    flip() {
      touch();
      setFlipped(!flipped);
    },
    tug(dx, dy) {
      touch();
      V.x += dx * 12;
      V.y -= dy * 12;
      wake();
    },
    dispose() {
      cancelAnimationFrame(raf);
      window.clearTimeout(copiedTimer);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      section.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      section.style.cursor = "";
      [scene, envScene].forEach((root) => root.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => x.dispose());
      }));
      [frontTex, backTex, spoolTex, envTex, shadowTex].forEach((t) => t.dispose());
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
