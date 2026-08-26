"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

const ORDERED_DITHER_4X4 = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
];

export type DitherHoverBackgroundProps = {
  baseColor?: string;
  gridColor?: string;
  gridSize?: number;
  dotRadius?: number;
  ditherColor?: string;
  radiusPercent?: number;
  followDurationMs?: number;
  fadeDurationMs?: number;
  intensity?: number;
  ditherDotSize?: number;
  jitter?: number;
  opacity?: number;
  blobWobble?: number;
  blobLobes?: number;
  blobMorphMs?: number;
  velocitySaturation?: number;
  velocityDecayMs?: number;
  className?: string;
};

export function DitherHoverBackground({
  baseColor = "#161616",
  gridColor = "rgba(255, 255, 255, 0.15)",
  gridSize = 10,
  dotRadius = 0.75,
  ditherColor = "rgba(0, 0, 0, 0.88)",
  radiusPercent = 0.46,
  followDurationMs = 560,
  fadeDurationMs = 420,
  intensity = 1,
  ditherDotSize = 2.5,
  jitter = 0,
  opacity = 1,
  blobWobble = 0.18,
  blobLobes = 4,
  blobMorphMs = 4200,
  velocitySaturation = 1.6,
  velocityDecayMs = 380,
  className,
}: DitherHoverBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = canvas?.parentElement;
    if (!canvas || !container) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const state = {
      width: 0,
      height: 0,
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      intensity: 0,
      pointerInside: false,
      frame: 0,
      previousTime: 0,
      morphPhase: 0,
      velocity: 0,
      velocityTarget: 0,
      lastMoveTime: 0,
      lastPointerX: 0,
      lastPointerY: 0,
    };

    const hash = (a: number, b: number) => {
      const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
      return (n - Math.floor(n)) * 2 - 1;
    };

    const blobRadius = (angle: number, baseRadius: number) => {
      const primary = Math.sin(angle * blobLobes + state.morphPhase);
      const secondary =
        Math.sin(angle * (blobLobes + 1) - state.morphPhase * 1.3) * 0.5;
      return baseRadius * (1 + blobWobble * (primary + secondary) * 0.6);
    };

    const draw = () => {
      const { width, height } = state;
      context.clearRect(0, 0, width, height);
      if (state.intensity <= 0.002) return;

      const baseRadius = Math.max(width, height) * radiusPercent;
      const maxRadius = baseRadius * (1 + blobWobble);
      const startX = Math.max(0, state.x - maxRadius);
      const endX = Math.min(width, state.x + maxRadius);
      const startY = Math.max(0, state.y - maxRadius);
      const endY = Math.min(height, state.y + maxRadius);
      context.fillStyle = ditherColor;

      const maskDotSize = Math.max(ditherDotSize, 0.5);
      const jitterAmount = jitter * gridSize * 0.5;
      const referenceDotSize = 2.5;
      const densityBoost = Math.max(1, referenceDotSize / maskDotSize);
      const effectiveIntensity = state.intensity * intensity * densityBoost;

      for (
        let y = Math.floor(startY / gridSize) * gridSize + gridSize / 2;
        y < endY;
        y += gridSize
      ) {
        for (
          let x = Math.floor(startX / gridSize) * gridSize + gridSize / 2;
          x < endX;
          x += gridSize
        ) {
          const col = Math.floor(x / gridSize);
          const rowIdx = Math.floor(y / gridSize);
          const jx = jitterAmount ? hash(col, rowIdx) * jitterAmount : 0;
          const jy = jitterAmount ? hash(rowIdx, col + 17) * jitterAmount : 0;
          const px = x + jx;
          const py = y + jy;

          const dx = px - state.x;
          const dy = py - state.y;
          const distance = Math.hypot(dx, dy);
          const angle = Math.atan2(dy, dx);
          const localRadius = blobRadius(angle, baseRadius);
          const falloff =
            Math.max(0, 1 - distance / localRadius) * effectiveIntensity;

          const column = col & 3;
          const row = rowIdx & 3;
          if (falloff > (ORDERED_DITHER_4X4[row * 4 + column] + 0.5) / 16) {
            context.fillRect(
              px - maskDotSize / 2,
              py - maskDotSize / 2,
              maskDotSize,
              maskDotSize,
            );
          }
        }
      }
    };

    const animate = (time: number) => {
      const elapsed = state.previousTime
        ? Math.min(time - state.previousTime, 64)
        : 16;
      state.previousTime = time;
      const followAmount = 1 - Math.pow(0.1, elapsed / followDurationMs);
      const fadeAmount = 1 - Math.pow(0.1, elapsed / fadeDurationMs);
      const velocityAmount =
        1 - Math.pow(0.1, elapsed / Math.max(velocityDecayMs, 16));

      state.x += (state.targetX - state.x) * followAmount;
      state.y += (state.targetY - state.y) * followAmount;

      state.velocityTarget = Math.max(
        0,
        state.velocityTarget - elapsed * 0.0025,
      );
      state.velocity += (state.velocityTarget - state.velocity) * velocityAmount;

      const targetIntensity = state.pointerInside
        ? velocitySaturation > 0
          ? state.velocity
          : 1
        : 0;
      state.intensity += (targetIntensity - state.intensity) * fadeAmount;
      state.morphPhase +=
        (elapsed / Math.max(blobMorphMs, 100)) * Math.PI * 2;
      draw();

      const settled =
        Math.abs(state.targetX - state.x) < 0.2 &&
        Math.abs(state.targetY - state.y) < 0.2 &&
        state.intensity < 0.004 &&
        state.velocity < 0.004 &&
        !state.pointerInside;
      state.frame = settled ? 0 : window.requestAnimationFrame(animate);
    };

    const startAnimation = () => {
      if (!state.frame && !reducedMotion.matches) {
        state.previousTime = 0;
        state.frame = window.requestAnimationFrame(animate);
      }
    };

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      state.width = bounds.width;
      state.height = bounds.height;
      canvas.width = Math.round(bounds.width * dpr);
      canvas.height = Math.round(bounds.height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!state.x && !state.y) {
        state.x = state.targetX = bounds.width / 2;
        state.y = state.targetY = bounds.height / 2;
      }
      draw();
    };

    const move = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      const nextX = event.clientX - bounds.left;
      const nextY = event.clientY - bounds.top;
      const now = event.timeStamp || performance.now();

      if (velocitySaturation > 0 && state.lastMoveTime) {
        const dt = Math.max(now - state.lastMoveTime, 1);
        const speed =
          Math.hypot(nextX - state.lastPointerX, nextY - state.lastPointerY) /
          dt;
        const normalized = Math.min(speed / velocitySaturation, 1);
        state.velocityTarget = Math.max(state.velocityTarget, normalized);
      }

      state.lastMoveTime = now;
      state.lastPointerX = nextX;
      state.lastPointerY = nextY;
      state.targetX = nextX;
      state.targetY = nextY;
      state.pointerInside = true;
      startAnimation();
    };

    const leave = () => {
      state.pointerInside = false;
      state.lastMoveTime = 0;
      state.velocityTarget = 0;
      startAnimation();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    container.addEventListener("pointerenter", move);
    container.addEventListener("pointermove", move);
    container.addEventListener("pointerleave", leave);
    resize();

    return () => {
      observer.disconnect();
      container.removeEventListener("pointerenter", move);
      container.removeEventListener("pointermove", move);
      container.removeEventListener("pointerleave", leave);
      if (state.frame) window.cancelAnimationFrame(state.frame);
    };
  }, [
    ditherColor,
    ditherDotSize,
    dotRadius,
    fadeDurationMs,
    followDurationMs,
    gridSize,
    radiusPercent,
    intensity,
    jitter,
    blobWobble,
    blobLobes,
    blobMorphMs,
    velocitySaturation,
    velocityDecayMs,
  ]);

  return (
    <>
      <div
        aria-hidden
        className={cn("pointer-events-none absolute inset-0 z-0", className)}
        style={{
          backgroundColor: baseColor,
          backgroundImage: `radial-gradient(${gridColor} ${dotRadius}px, transparent ${dotRadius}px)`,
          backgroundSize: `${gridSize}px ${gridSize}px`,
          opacity,
        }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 z-[1] h-full w-full",
          className,
        )}
        style={{ opacity }}
      />
    </>
  );
}
