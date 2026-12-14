"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

/*
 * Heat-map fluid behind the homepage hero.
 *
 * A compact GPU "stable fluids" solver (Stam): advect → curl/vorticity → divergence →
 * Jacobi pressure → gradient subtract. The cursor injects velocity and dye; the dye is drawn
 * through a heat-map ramp (blue → purple → pink → orange → yellow) whose alpha rises with
 * intensity, so faint dye melts back into the off-white page. WebGL2 only — anything else
 * (or prefers-reduced-motion) simply renders nothing.
 */

const CONFIG = {
  simRes: 128,
  dyeRes: 512,
  maxDpr: 1.5,
  timeScale: 0.55, // < 1 slows the whole simulation down
  velocityDissipation: 0.35,
  dyeDissipation: 0.55, // color lingers, then dissolves slowly back to off-white
  pressure: 0.8,
  pressureIterations: 20,
  curl: 6, // low vorticity = rounded, silky swirls instead of crinkly edges
  splatRadius: 0.0028,
  splatForce: 2800,
  maxDye: 0.11,
  pointerEase: 0.25, // the trail chases the cursor, smoothing out jittery mouse input
};

// ───────────── Shaders ─────────────

const VERT = `#version 300 es
precision highp float;
in vec2 aPosition;
uniform vec2 texelSize;
out vec2 vUv; out vec2 vL; out vec2 vR; out vec2 vT; out vec2 vB;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(texelSize.x, 0.0);
  vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y);
  vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const FRAG_HEAD = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv; in vec2 vL; in vec2 vR; in vec2 vT; in vec2 vB;
out vec4 fragColor;
`;

const FRAG = {
  clear: `uniform sampler2D uTexture; uniform float value;
  void main() { fragColor = value * texture(uTexture, vUv); }`,

  splat: `uniform sampler2D uTarget; uniform float aspectRatio; uniform vec3 color; uniform vec2 point; uniform float radius;
  void main() {
    vec2 p = vUv - point; p.x *= aspectRatio;
    vec3 s = exp(-dot(p, p) / radius) * color;
    fragColor = vec4(texture(uTarget, vUv).xyz + s, 1.0);
  }`,

  advection: `uniform sampler2D uVelocity; uniform sampler2D uSource; uniform vec2 texelSize; uniform float dt; uniform float dissipation;
  void main() {
    vec2 coord = vUv - dt * texture(uVelocity, vUv).xy * texelSize;
    fragColor = texture(uSource, coord) / (1.0 + dissipation * dt);
  }`,

  divergence: `uniform sampler2D uVelocity;
  void main() {
    float L = texture(uVelocity, vL).x; float R = texture(uVelocity, vR).x;
    float T = texture(uVelocity, vT).y; float B = texture(uVelocity, vB).y;
    vec2 C = texture(uVelocity, vUv).xy;
    if (vL.x < 0.0) L = -C.x; if (vR.x > 1.0) R = -C.x;
    if (vT.y > 1.0) T = -C.y; if (vB.y < 0.0) B = -C.y;
    fragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
  }`,

  curl: `uniform sampler2D uVelocity;
  void main() {
    float L = texture(uVelocity, vL).y; float R = texture(uVelocity, vR).y;
    float T = texture(uVelocity, vT).x; float B = texture(uVelocity, vB).x;
    fragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
  }`,

  vorticity: `uniform sampler2D uVelocity; uniform sampler2D uCurl; uniform float curl; uniform float dt;
  void main() {
    float L = texture(uCurl, vL).x; float R = texture(uCurl, vR).x;
    float T = texture(uCurl, vT).x; float B = texture(uCurl, vB).x;
    float C = texture(uCurl, vUv).x;
    vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
    force /= length(force) + 0.0001;
    force *= curl * C; force.y *= -1.0;
    vec2 vel = texture(uVelocity, vUv).xy + force * dt;
    fragColor = vec4(clamp(vel, -1000.0, 1000.0), 0.0, 1.0);
  }`,

  pressure: `uniform sampler2D uPressure; uniform sampler2D uDivergence;
  void main() {
    float L = texture(uPressure, vL).x; float R = texture(uPressure, vR).x;
    float T = texture(uPressure, vT).x; float B = texture(uPressure, vB).x;
    float div = texture(uDivergence, vUv).x;
    fragColor = vec4((L + R + B + T - div) * 0.25, 0.0, 0.0, 1.0);
  }`,

  gradient: `uniform sampler2D uPressure; uniform sampler2D uVelocity;
  void main() {
    float L = texture(uPressure, vL).x; float R = texture(uPressure, vR).x;
    float T = texture(uPressure, vT).x; float B = texture(uPressure, vB).x;
    vec2 vel = texture(uVelocity, vUv).xy - vec2(R - L, T - B);
    fragColor = vec4(vel, 0.0, 1.0);
  }`,

  // Heat-map ramp with premultiplied alpha so low intensities fade into the page.
  display: `uniform sampler2D uTexture;
  vec3 heat(float t) {
    vec3 c0 = vec3(0.231, 0.357, 1.000); // blue   #3B5BFF
    vec3 c1 = vec3(0.482, 0.247, 0.949); // purple #7B3FF2
    vec3 c2 = vec3(0.941, 0.314, 0.620); // pink   #F0509E
    vec3 c3 = vec3(1.000, 0.541, 0.165); // orange #FF8A2A
    vec3 c4 = vec3(1.000, 0.847, 0.290); // yellow #FFD84A
    if (t < 0.25) return mix(c0, c1, t / 0.25);
    if (t < 0.50) return mix(c1, c2, (t - 0.25) / 0.25);
    if (t < 0.75) return mix(c2, c3, (t - 0.50) / 0.25);
    return mix(c3, c4, (t - 0.75) / 0.25);
  }
  void main() {
    float t = clamp(texture(uTexture, vUv).r, 0.0, 1.0);
    float a = smoothstep(0.01, 0.7, t) * 0.72;
    fragColor = vec4(heat(t) * a, a);
  }`,
};

// ───────────── GL helpers ─────────────

type Program = { program: WebGLProgram; uniforms: Record<string, WebGLUniformLocation | null> };
type FBO = {
  texture: WebGLTexture;
  fbo: WebGLFramebuffer;
  width: number;
  height: number;
  texel: [number, number];
  attach: (unit: number) => number;
};
type DoubleFBO = { width: number; height: number; texel: [number, number]; read: FBO; write: FBO; swap: () => void };

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? "shader");
  return shader;
}

function makeProgram(gl: WebGL2RenderingContext, vert: WebGLShader, fragSource: string): Program {
  const program = gl.createProgram()!;
  gl.attachShader(program, vert);
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG_HEAD + fragSource));
  gl.bindAttribLocation(program, 0, "aPosition");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "link");
  const uniforms: Program["uniforms"] = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < count; i++) {
    const name = gl.getActiveUniform(program, i)!.name;
    uniforms[name] = gl.getUniformLocation(program, name);
  }
  return { program, uniforms };
}

/** Eased pointer position in CSS pixels relative to the canvas, or null when the pointer has left. */
export type PointerListener = (p: { x: number; y: number } | null) => void;

function startFluid(canvas: HTMLCanvasElement, area: HTMLElement, onPointer?: PointerListener) {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) return null;
  gl.getExtension("EXT_color_buffer_float");
  gl.getExtension("EXT_color_buffer_half_float");

  const vert = compile(gl, gl.VERTEX_SHADER, VERT);
  const p = Object.fromEntries(Object.entries(FRAG).map(([k, src]) => [k, makeProgram(gl, vert, src)])) as Record<
    keyof typeof FRAG,
    Program
  >;

  // Full-screen quad.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(0);

  const textures: WebGLTexture[] = [];
  const framebuffers: WebGLFramebuffer[] = [];

  function createFBO(w: number, h: number): FBO {
    const texture = gl!.createTexture()!;
    gl!.bindTexture(gl!.TEXTURE_2D, texture);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, gl!.LINEAR);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE);
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA16F, w, h, 0, gl!.RGBA, gl!.HALF_FLOAT, null);
    const fbo = gl!.createFramebuffer()!;
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, fbo);
    gl!.framebufferTexture2D(gl!.FRAMEBUFFER, gl!.COLOR_ATTACHMENT0, gl!.TEXTURE_2D, texture, 0);
    if (gl!.checkFramebufferStatus(gl!.FRAMEBUFFER) !== gl!.FRAMEBUFFER_COMPLETE) throw new Error("fbo");
    gl!.viewport(0, 0, w, h);
    gl!.clearColor(0, 0, 0, 0);
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    textures.push(texture);
    framebuffers.push(fbo);
    return {
      texture,
      fbo,
      width: w,
      height: h,
      texel: [1 / w, 1 / h],
      attach(unit) {
        gl!.activeTexture(gl!.TEXTURE0 + unit);
        gl!.bindTexture(gl!.TEXTURE_2D, texture);
        return unit;
      },
    };
  }

  function createDouble(w: number, h: number): DoubleFBO {
    const d: DoubleFBO = {
      width: w,
      height: h,
      texel: [1 / w, 1 / h],
      read: createFBO(w, h),
      write: createFBO(w, h),
      swap() {
        [d.read, d.write] = [d.write, d.read];
      },
    };
    return d;
  }

  const resolution = (res: number) => {
    const aspect = gl.drawingBufferWidth / gl.drawingBufferHeight;
    const min = Math.round(res);
    const max = Math.round(res * (aspect < 1 ? 1 / aspect : aspect));
    return aspect > 1 ? { w: max, h: min } : { w: min, h: max };
  };

  let velocity!: DoubleFBO, dye!: DoubleFBO, pressure!: DoubleFBO, divergence!: FBO, curl!: FBO;

  function freeTargets() {
    textures.splice(0).forEach((t) => gl!.deleteTexture(t));
    framebuffers.splice(0).forEach((f) => gl!.deleteFramebuffer(f));
  }

  function initTargets() {
    freeTargets();
    const sim = resolution(CONFIG.simRes);
    const dyeSize = resolution(CONFIG.dyeRes);
    velocity = createDouble(sim.w, sim.h);
    pressure = createDouble(sim.w, sim.h);
    divergence = createFBO(sim.w, sim.h);
    curl = createFBO(sim.w, sim.h);
    dye = createDouble(dyeSize.w, dyeSize.h);
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, CONFIG.maxDpr);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width === w && canvas.height === h && velocity) return;
    canvas.width = w;
    canvas.height = h;
    initTargets();
  }

  function blit(target: FBO | null) {
    if (target) {
      gl!.viewport(0, 0, target.width, target.height);
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, target.fbo);
    } else {
      gl!.viewport(0, 0, gl!.drawingBufferWidth, gl!.drawingBufferHeight);
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
    }
    gl!.drawElements(gl!.TRIANGLES, 6, gl!.UNSIGNED_SHORT, 0);
  }

  function bindProgram(prog: Program) {
    gl!.useProgram(prog.program);
    return prog.uniforms;
  }

  function splat(x: number, y: number, dx: number, dy: number, amount: number) {
    const aspect = canvas.width / canvas.height;
    const radius = CONFIG.splatRadius * (aspect > 1 ? aspect : 1);
    let u = bindProgram(p.splat);
    gl!.uniform1i(u.uTarget, velocity.read.attach(0));
    gl!.uniform1f(u.aspectRatio, aspect);
    gl!.uniform2f(u.point, x, y);
    gl!.uniform3f(u.color, dx, dy, 0);
    gl!.uniform1f(u.radius, radius);
    blit(velocity.write);
    velocity.swap();
    u = bindProgram(p.splat);
    gl!.uniform1i(u.uTarget, dye.read.attach(0));
    gl!.uniform3f(u.color, amount, 0, 0);
    blit(dye.write);
    dye.swap();
  }

  function step(dt: number) {
    let u = bindProgram(p.curl);
    gl!.uniform2f(u.texelSize, ...velocity.texel);
    gl!.uniform1i(u.uVelocity, velocity.read.attach(0));
    blit(curl);

    u = bindProgram(p.vorticity);
    gl!.uniform2f(u.texelSize, ...velocity.texel);
    gl!.uniform1i(u.uVelocity, velocity.read.attach(0));
    gl!.uniform1i(u.uCurl, curl.attach(1));
    gl!.uniform1f(u.curl, CONFIG.curl);
    gl!.uniform1f(u.dt, dt);
    blit(velocity.write);
    velocity.swap();

    u = bindProgram(p.divergence);
    gl!.uniform2f(u.texelSize, ...velocity.texel);
    gl!.uniform1i(u.uVelocity, velocity.read.attach(0));
    blit(divergence);

    u = bindProgram(p.clear);
    gl!.uniform1i(u.uTexture, pressure.read.attach(0));
    gl!.uniform1f(u.value, CONFIG.pressure);
    blit(pressure.write);
    pressure.swap();

    u = bindProgram(p.pressure);
    gl!.uniform2f(u.texelSize, ...velocity.texel);
    gl!.uniform1i(u.uDivergence, divergence.attach(0));
    for (let i = 0; i < CONFIG.pressureIterations; i++) {
      gl!.uniform1i(u.uPressure, pressure.read.attach(1));
      blit(pressure.write);
      pressure.swap();
    }

    u = bindProgram(p.gradient);
    gl!.uniform2f(u.texelSize, ...velocity.texel);
    gl!.uniform1i(u.uPressure, pressure.read.attach(0));
    gl!.uniform1i(u.uVelocity, velocity.read.attach(1));
    blit(velocity.write);
    velocity.swap();

    u = bindProgram(p.advection);
    gl!.uniform2f(u.texelSize, ...velocity.texel);
    const v = velocity.read.attach(0);
    gl!.uniform1i(u.uVelocity, v);
    gl!.uniform1i(u.uSource, v);
    gl!.uniform1f(u.dt, dt);
    gl!.uniform1f(u.dissipation, CONFIG.velocityDissipation);
    blit(velocity.write);
    velocity.swap();

    gl!.uniform1i(u.uVelocity, velocity.read.attach(0));
    gl!.uniform1i(u.uSource, dye.read.attach(1));
    gl!.uniform1f(u.dissipation, CONFIG.dyeDissipation);
    blit(dye.write);
    dye.swap();
  }

  function render() {
    const u = bindProgram(p.display);
    gl!.uniform1i(u.uTexture, dye.read.attach(0));
    blit(null);
  }

  // ── Input: the cursor stirs the fluid (mouse / pen only — touch keeps native scrolling). ──
  // Events only update a target; each frame an eased "virtual pointer" glides toward it and
  // leaves splats along the way, so the trail is a continuous ribbon rather than dots.
  const queue: [number, number, number, number, number][] = [];
  let target: { x: number; y: number } | null = null;
  let pos: { x: number; y: number } | null = null;
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    const rect = canvas.getBoundingClientRect();
    target = { x: (e.clientX - rect.left) / rect.width, y: 1 - (e.clientY - rect.top) / rect.height };
    if (!pos) pos = { ...target };
  };
  const onLeave = () => {
    target = null;
    pos = null;
    onPointer?.(null);
  };
  const followPointer = () => {
    if (!target || !pos) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const dx = (target.x - pos.x) * CONFIG.pointerEase;
    const dy = (target.y - pos.y) * CONFIG.pointerEase;
    const dist = Math.hypot(dx * w, dy * h); // pixels travelled this frame
    if (dist < 0.4) {
      onPointer?.({ x: pos.x * w, y: (1 - pos.y) * h });
      return;
    }
    const steps = Math.min(8, Math.ceil(dist / 14));
    const amount = Math.min(CONFIG.maxDye, 0.012 + dist * 0.0028) / steps;
    for (let i = 1; i <= steps; i++) {
      queue.push([pos.x + (dx * i) / steps, pos.y + (dy * i) / steps, (dx / steps) * CONFIG.splatForce * 3, (dy / steps) * CONFIG.splatForce * 3, amount]);
    }
    pos = { x: pos.x + dx, y: pos.y + dy };
    onPointer?.({ x: pos.x * w, y: (1 - pos.y) * h });
  };
  area.addEventListener("pointermove", onMove);
  area.addEventListener("pointerleave", onLeave);

  // ── A few gentle ambient swirls on load so the hero isn't empty before the mouse moves. ──
  const ambient = () => {
    for (let i = 0; i < 4; i++) {
      const a = Math.random() * Math.PI * 2;
      queue.push([0.15 + Math.random() * 0.7, 0.3 + Math.random() * 0.55, Math.cos(a) * 160, Math.sin(a) * 160, 0.18]);
    }
  };

  // ── Loop: runs only while the hero is on screen and the tab is visible. ──
  let raf = 0;
  let onScreen = true;
  let lastTime = performance.now();
  const frame = (now: number) => {
    raf = 0;
    const dt = Math.min((now - lastTime) / 1000, 1 / 30) * CONFIG.timeScale;
    lastTime = now;
    resize();
    followPointer();
    while (queue.length) splat(...queue.shift()!);
    step(dt);
    render();
    schedule();
  };
  const schedule = () => {
    if (!raf && onScreen && !document.hidden) {
      lastTime = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) schedule();
  });
  io.observe(canvas);
  const onVisibility = () => schedule();
  document.addEventListener("visibilitychange", onVisibility);

  resize();
  ambient();
  schedule();

  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    document.removeEventListener("visibilitychange", onVisibility);
    area.removeEventListener("pointermove", onMove);
    area.removeEventListener("pointerleave", onLeave);
    freeTargets();
    // Free GPU objects but keep the context alive: React may re-run this effect on the same canvas,
    // and a lost context can't be recovered.
    Object.values(p).forEach(({ program }) => gl.deleteProgram(program));
    gl.deleteShader(vert);
  };
}

/**
 * Absolutely-positioned canvas; place inside a `relative` hero. Listens to pointer moves on its parent.
 * `onPointer` receives the same eased position the fluid follows, so other layers can track the blob.
 */
export function FluidHero({ onPointer }: { onPointer?: PointerListener }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();
  const listener = useRef(onPointer);
  useEffect(() => {
    listener.current = onPointer;
  }, [onPointer]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || reducedMotion || !canvas.parentElement) return;
    let cleanup: (() => void) | null = null;
    try {
      cleanup = startFluid(canvas, canvas.parentElement, (p) => listener.current?.(p));
    } catch {
      // WebGL unsupported or a driver quirk: leave the hero as plain off-white.
      cleanup = null;
    }
    return () => cleanup?.();
  }, [reducedMotion]);

  // Always render the (transparent) canvas so server and client markup match; the effect above simply
  // never starts the simulation for reduced-motion users.
  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full [mask-image:linear-gradient(to_bottom,transparent,black_10%,black_65%,transparent)]"
    />
  );
}
