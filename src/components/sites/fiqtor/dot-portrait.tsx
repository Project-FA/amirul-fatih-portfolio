"use client";

import { useEffect, useRef } from "react";
import rawPortrait from "@/data/dot-portrait.json";
import rawConfig from "@/data/hero-config.json";

interface PortraitData {
  w: number;
  h: number;
  d: [number, number, number, number?][];
}
interface PortraitConfig {
  fill: number;
  hoverRadius: number;
  push: number;
  spring: number;
  damping: number;
  grow: number;
  breathe: number;
  introMs: number;
  burst: number;
}

const ht = rawPortrait as unknown as PortraitData;
const X = rawConfig as unknown as PortraitConfig;
const GT = 0.866;
const Z = ht.d.length;
const easeOutCubic = (e: number) => 1 - (1 - e) ** 3;

function parseBrightness(color: string): number | null {
  const hex = color.match(/^#([\da-f]{3}|[\da-f]{6})$/i);
  if (hex) {
    const full =
      hex[1].length === 3
        ? hex[1]
            .split("")
            .map((c) => c + c)
            .join("")
        : hex[1];
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  const rgb = color.match(/rgba?\(([^)]+)\)/);
  if (rgb) {
    const [r, g, b] = rgb[1]
      .split(/[\s,/]+/)
      .filter(Boolean)
      .map(Number);
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  }
  const named: Record<string, string> = { white: "#ffffff", black: "#000000" };
  const lower = color.toLowerCase();
  return lower in named ? parseBrightness(named[lower]) : null;
}

export function DotPortrait({
  id,
  className,
  started = true,
}: {
  id?: string;
  className?: string;
  started?: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const startedRef = useRef(started);

  useEffect(() => {
    startedRef.current = started;
  }, [started]);

  useEffect(() => {
    const el = wrapRef.current;
    const canvas = canvasRef.current;
    if (!el || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const px = new Float32Array(Z);
    const py = new Float32Array(Z);
    const x = new Float32Array(Z);
    const y = new Float32Array(Z);
    const vx = new Float32Array(Z);
    const vy = new Float32Array(Z);
    const homeX = new Float32Array(Z);
    const homeY = new Float32Array(Z);
    const delay = new Float32Array(Z);
    const shade = new Uint8Array(Z);
    const edge = new Float32Array(Z);
    const alpha = new Float32Array(Z);
    const targetX = new Float32Array(Z);
    const targetY = new Float32Array(Z);

    for (let i = 0; i < Z; i++) {
      const [a, b, c, e] = ht.d[i];
      px[i] = a;
      py[i] = b * GT;
      shade[i] = c;
      edge[i] = e ?? 1;
    }
    const fieldW = ht.w;
    const fieldH = ht.h * GT;
    let W = 0;
    let H = 0;
    let dpr = 1;
    let scale = 1;
    let offX = 0;
    let offY = 0;
    let hoverRadius = 100;
    let settled = false;
    let introStart = performance.now();
    let inverted = false;
    let invertApplied = false;

    const readVar = (names: string[]) => {
      for (const name of names) {
        for (const node of [el, document.documentElement]) {
          const v = getComputedStyle(node).getPropertyValue(name).trim();
          if (v && v !== "inherit" && v !== "initial" && v !== "unset") return v;
        }
      }
      return "";
    };
    const computeAlpha = () => {
      for (let i = 0; i < Z; i++) alpha[i] = inverted ? (10 - shade[i]) / 9 : shade[i] / 9;
    };
    const palette = () => {
      const color = readVar(["--dot-color"]);
      const bg = readVar(["--hero-bg", "--next-bg", "--page-bg"]);
      const b = bg ? parseBrightness(bg) : null;
      const base = color || (b !== null && b > 0.5 ? "#0a0a0a" : "#fff");
      inverted = readVar(["--dot-invert"]) === "1";
      if (inverted !== invertApplied) {
        invertApplied = inverted;
        computeAlpha();
      }
      return { base };
    };

    const resize = () => {
      const rect = el.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, rect.width);
      H = Math.max(1, rect.height);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scale = Math.min(W / fieldW, H / fieldH) * X.fill;
      offX = (W - fieldW * scale) / 2;
      offY = (H - fieldH * scale) / 2;
      hoverRadius = fieldH * scale * X.hoverRadius;
      for (let i = 0; i < Z; i++) {
        const gx = offX + px[i] * scale;
        const gy = offY + py[i] * scale;
        if (settled) {
          x[i] += gx - targetX[i];
          y[i] += gy - targetY[i];
        }
        targetX[i] = gx;
        targetY[i] = gy;
      }
    };

    const scatter = () => {
      settled = false;
      introStart = performance.now();
      const cx = W / 2;
      const cy = H / 2;
      for (let i = 0; i < Z; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = (0.4 + Math.random() * 0.9) * Math.max(W, H) * 0.6;
        homeX[i] = cx + Math.cos(a) * r;
        homeY[i] = cy + Math.sin(a) * r;
        x[i] = homeX[i];
        y[i] = homeY[i];
        vx[i] = vy[i] = 0;
        const dx = targetX[i] - cx;
        const dy = targetY[i] - cy;
        delay[i] =
          Math.min(0.55, Math.hypot(dx, dy) / (Math.max(W, H) * 1.6)) + Math.random() * 0.18;
      }
    };

    const pointer = { x: -9999, y: -9999, active: false };
    const rings: { x: number; y: number; t: number; target: number }[] = [];

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      pointer.active = true;
    };
    const onDown = (e: PointerEvent) => {
      onMove(e);
      const edge = Math.min(pointer.x, W - pointer.x, pointer.y, H - pointer.y);
      const target = Math.min(hoverRadius * 2.4, edge * 0.9);
      if (target >= hoverRadius * 0.35) {
        rings.push({ x: pointer.x, y: pointer.y, t: performance.now(), target });
      }
      const reach = hoverRadius * 2.4;
      for (let i = 0; i < Z; i++) {
        const dx = x[i] - pointer.x;
        const dy = y[i] - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < reach && dist > 0.01) {
          const force = (1 - dist / reach) ** 2 * X.burst * (0.6 + Math.random() * 0.8);
          vx[i] += (dx / dist) * force;
          vy[i] += (dy / dist) * force;
        }
      }
    };
    const onLeave = () => {
      pointer.active = false;
      pointer.x = pointer.y = -9999;
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") onLeave();
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("pointercancel", onLeave);
    el.addEventListener("pointerup", onUp);

    let running = true;
    let last = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      const step = Math.min(2.2, (now - last) / 16.67);
      last = now;
      const since = startedRef.current ? now - introStart : 0;
      const progress = Math.min(1, since / X.introMs);
      if (!settled && progress >= 1) settled = true;
      ctx.clearRect(0, 0, W, H);
      const cs = getComputedStyle(el);
      const pal = palette();
      ctx.fillStyle = pal.base;
      const dotScale = Number(cs.getPropertyValue("--dot-scale")) || 1;
      const dotFill = Number(cs.getPropertyValue("--dot-fill")) || 0.36;
      const baseRadius = scale * dotFill * dotScale * 0.82;
      const R = hoverRadius;
      const R2 = R * R;
      const time = now / 1000;
      const damp = X.damping ** +step;
      const spring = X.spring * step;
      ctx.beginPath();
      for (let i = 0; i < Z; i++) {
        let appear = 1;
        if (!settled) {
          appear = Math.min(1, Math.max(0, (progress - delay[i]) / (1 - delay[i] + 1e-4)));
          if (appear <= 0) continue;
        }
        let fx = (targetX[i] - x[i]) * spring;
        let fy = (targetY[i] - y[i]) * spring;
        let glow = 0;
        if (pointer.active) {
          const dx = x[i] - pointer.x;
          const dy = y[i] - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < R2) {
            const d = Math.sqrt(d2) + 0.001;
            const f = 1 - d / R;
            const force = f * f * X.push * step;
            fx += (dx / d) * force;
            fy += (dy / d) * force;
            glow = f;
          }
        }
        vx[i] = (vx[i] + fx) * damp;
        vy[i] = (vy[i] + fy) * damp;
        x[i] += vx[i] * step;
        y[i] += vy[i] * step;
        const breathe = reduced
          ? 0
          : Math.sin(time * 1.6 + px[i] * 0.09 + py[i] * 0.07) * X.breathe;
        const radius =
          baseRadius *
          (0.05 + 0.95 * alpha[i]) *
          edge[i] *
          (1 + breathe + glow * X.grow) *
          (settled ? 1 : easeOutCubic(appear));
        if (radius < 0.15) continue;
        ctx.moveTo(x[i] + radius, y[i]);
        ctx.arc(x[i], y[i], radius, 0, 6.2832);
      }
      ctx.fill();
      ctx.globalAlpha = 1;
      for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i];
        const p = (now - ring.t) / 900;
        if (p >= 1) {
          rings.splice(i, 1);
          continue;
        }
        const a = ring.target * easeOutCubic(p);
        ctx.globalAlpha = (1 - p) * 0.5;
        ctx.strokeStyle = ctx.fillStyle;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, a, 0, 6.2832);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    };

    palette();
    computeAlpha();
    invertApplied = inverted;
    resize();
    scatter();
    if (reduced) {
      for (let i = 0; i < Z; i++) {
        x[i] = targetX[i];
        y[i] = targetY[i];
      }
      settled = true;
    }
    raf = requestAnimationFrame(frame);

    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 60);
    });
    ro.observe(el);

    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      const nowVisible = entry.isIntersecting;
      if (nowVisible && !visible) {
        visible = true;
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
      visible = nowVisible;
    });
    io.observe(el);

    return () => {
      running = false;
      visible = false;
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointercancel", onLeave);
      el.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <div
      className={className ?? "dot-portrait"}
      id={id}
      aria-label="Interactive dot portrait"
      role="img"
      ref={wrapRef}
    >
      <canvas ref={canvasRef} />
    </div>
  );
}
