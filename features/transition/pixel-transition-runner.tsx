"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import gsap from "gsap";
import type { TransitionSettings, WaveDirection } from "./defaults";

export type PixelTransitionHandle = {
  flash: (onCovered: () => void) => Promise<void>;
  preview: () => Promise<void>;
};

type PixelData = { el: HTMLDivElement; order: number };

const ORDER_FNS: Record<
  WaveDirection,
  (c: number, r: number, cols: number, rows: number) => number
> = {
  "tl-br": (c, r, cols, rows) => Math.hypot(c, r) / Math.hypot(cols, rows),
  "tr-bl": (c, r, cols, rows) =>
    Math.hypot(cols - 1 - c, r) / Math.hypot(cols, rows),
  "bl-tr": (c, r, cols, rows) =>
    Math.hypot(c, rows - 1 - r) / Math.hypot(cols, rows),
  "br-tl": (c, r, cols, rows) =>
    Math.hypot(cols - 1 - c, rows - 1 - r) / Math.hypot(cols, rows),
  "l-r": (c, _r, cols) => c / Math.max(1, cols - 1),
  "r-l": (c, _r, cols) => (cols - 1 - c) / Math.max(1, cols - 1),
  "t-b": (_c, r, _cols, rows) => r / Math.max(1, rows - 1),
  "b-t": (_c, r, _cols, rows) => (rows - 1 - r) / Math.max(1, rows - 1),
  "center-out": (c, r, cols, rows) => {
    const cx = (cols - 1) / 2;
    const cy = (rows - 1) / 2;
    return Math.hypot(c - cx, r - cy) / Math.hypot(cx, cy);
  },
  "center-in": (c, r, cols, rows) => {
    const cx = (cols - 1) / 2;
    const cy = (rows - 1) / 2;
    return 1 - Math.hypot(c - cx, r - cy) / Math.hypot(cx, cy);
  },
  random: () => Math.random(),
};

type Props = { settings: TransitionSettings };

export const PixelTransitionRunner = forwardRef<PixelTransitionHandle, Props>(
  function PixelTransitionRunner({ settings }, ref) {
    const hostRef = useRef<HTMLDivElement>(null);
    const gridRef = useRef<HTMLDivElement>(null);
    const pixelsRef = useRef<PixelData[]>([]);
    const settingsRef = useRef<TransitionSettings>(settings);
    const timelineRef = useRef<gsap.core.Timeline | null>(null);

    settingsRef.current = settings;

    useEffect(() => {
      const host = hostRef.current;
      const container = gridRef.current;
      if (!host || !container) return;

      const build = () => {
        const cfg = settingsRef.current;
        const width = host.clientWidth;
        const height = host.clientHeight;

        timelineRef.current?.kill();
        timelineRef.current = null;
        container.replaceChildren();
        pixelsRef.current = [];

        if (!width || !height) return;

        const cols = Math.ceil(width / cfg.pixelSize);
        const rows = Math.ceil(height / cfg.pixelSize);
        container.style.gridTemplateColumns = `repeat(${cols}, ${cfg.pixelSize}px)`;
        container.style.gridTemplateRows = `repeat(${rows}, ${cfg.pixelSize}px)`;

        const orderOf = ORDER_FNS[cfg.direction];
        const fragment = document.createDocumentFragment();

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const el = document.createElement("div");
            el.style.backgroundColor = cfg.color;
            el.style.opacity = "0";
            el.style.transform = "scale(0)";
            el.style.outline = cfg.showOutline
              ? `1px solid ${cfg.color}`
              : "none";
            el.style.willChange = "transform, opacity";
            const noise = (Math.random() - 0.5) * cfg.jitter;
            const order = Math.max(
              0,
              Math.min(1, orderOf(c, r, cols, rows) + noise),
            );
            fragment.appendChild(el);
            pixelsRef.current.push({ el, order });
          }
        }
        container.appendChild(fragment);
      };

      build();
      const obs = new ResizeObserver(build);
      obs.observe(host);
      return () => {
        obs.disconnect();
        timelineRef.current?.kill();
        timelineRef.current = null;
      };
    }, [
      settings.pixelSize,
      settings.color,
      settings.jitter,
      settings.direction,
      settings.showOutline,
    ]);

    const run = (onCovered: () => void) =>
      new Promise<void>((resolve) => {
        const pixels = pixelsRef.current;
        if (!pixels.length) {
          onCovered();
          resolve();
          return;
        }
        const cfg = settingsRef.current;
        const elements = [...pixels]
          .sort((a, b) => a.order - b.order)
          .map((p) => p.el);
        const stagger = { each: cfg.staggerEach, from: "start" as const };
        const targetOpacity = Math.max(0, Math.min(1, cfg.colorOpacity / 100));

        timelineRef.current?.kill();
        const tl = gsap.timeline({
          onComplete: () => {
            timelineRef.current = null;
            resolve();
          },
        });
        timelineRef.current = tl;
        tl.to(elements, {
          opacity: targetOpacity,
          scale: 1,
          duration: cfg.coverDur,
          ease: cfg.coverEase,
          stagger,
        })
          .call(onCovered)
          .to(
            elements,
            {
              opacity: 0,
              scale: 0,
              duration: cfg.revealDur,
              ease: cfg.revealEase,
              stagger,
            },
            `+=${cfg.hold}`,
          );
      });

    useImperativeHandle(ref, () => ({
      flash: (cb) => run(cb),
      preview: () => run(() => {}),
    }));

    return (
      <div
        ref={hostRef}
        className="pointer-events-none absolute inset-0 z-40 overflow-hidden"
      >
        <div
          ref={gridRef}
          className="grid h-full w-full content-start justify-start"
        />
      </div>
    );
  },
);
