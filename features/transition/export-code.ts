import JSZip from "jszip";
import type { TransitionSettings } from "./defaults";

function jsonPreset(settings: TransitionSettings) {
  return JSON.stringify(settings, null, 2);
}

function configSource(settings: TransitionSettings) {
  return `export type WaveDirection =
  | "tl-br"
  | "tr-bl"
  | "bl-tr"
  | "br-tl"
  | "l-r"
  | "r-l"
  | "t-b"
  | "b-t"
  | "center-out"
  | "center-in"
  | "random";

export type PixelTransitionConfig = {
  pixelSize: number;
  coverDur: number;
  revealDur: number;
  staggerEach: number;
  hold: number;
  jitter: number;
  color: string;
  colorOpacity: number;
  coverEase: string;
  revealEase: string;
  direction: WaveDirection;
  showOutline: boolean;
};

export const DEFAULT_PIXEL_TRANSITION: PixelTransitionConfig = ${JSON.stringify(
    settings,
    null,
    2,
  )};
`;
}

function componentSource() {
  return `"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import gsap from "gsap";
import {
  DEFAULT_PIXEL_TRANSITION,
  type PixelTransitionConfig,
  type WaveDirection,
} from "./pixelTransitionConfig";

export type PixelTransitionHandle = {
  /** Cover the container, run \`onCovered\`, then reveal. */
  flash: (onCovered: () => void) => Promise<void>;
  /** Cover then reveal without calling any callback. */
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

type Props = { settings?: PixelTransitionConfig };

export const PixelTransition = forwardRef<PixelTransitionHandle, Props>(
  function PixelTransition({ settings = DEFAULT_PIXEL_TRANSITION }, ref) {
    const hostRef = useRef<HTMLDivElement>(null);
    const gridRef = useRef<HTMLDivElement>(null);
    const pixelsRef = useRef<PixelData[]>([]);
    const settingsRef = useRef<PixelTransitionConfig>(settings);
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
        container.style.gridTemplateColumns = \`repeat(\${cols}, \${cfg.pixelSize}px)\`;
        container.style.gridTemplateRows = \`repeat(\${rows}, \${cfg.pixelSize}px)\`;

        const orderOf = ORDER_FNS[cfg.direction];
        const fragment = document.createDocumentFragment();

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const el = document.createElement("div");
            el.style.backgroundColor = cfg.color;
            el.style.opacity = "0";
            el.style.transform = "scale(0)";
            el.style.outline = cfg.showOutline
              ? \`1px solid \${cfg.color}\`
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
            \`+=\${cfg.hold}\`,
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
`;
}

function readmeSource(settings: TransitionSettings) {
  return `# Pixel Transition

A tileable pixel-wave transition. Cover a container with an ordered wave of
pixels, run your swap in the middle, then reveal. GSAP-driven timeline.

## Install

\`\`\`bash
npm install gsap
\`\`\`

Copy both files into your project (e.g. \`components/pixel-transition/\`):

- \`PixelTransition.tsx\`
- \`pixelTransitionConfig.ts\`

## Use

Place \`<PixelTransition />\` inside any \`relative\` (or \`fixed\`) container.
It fills its parent, so wrap it in a \`fixed inset-0\` element for a full
page-transition, or in a card for a scoped effect.

\`\`\`tsx
"use client";

import { useRef } from "react";
import { PixelTransition, type PixelTransitionHandle } from "./components/pixel-transition/PixelTransition";

export function AppShell({ children, onNavigate }: {
  children: React.ReactNode;
  onNavigate: (href: string) => void;
}) {
  const runnerRef = useRef<PixelTransitionHandle>(null);

  const go = (href: string) => {
    runnerRef.current?.flash(() => onNavigate(href));
  };

  return (
    <>
      {children}
      <div className="fixed inset-0 pointer-events-none z-[9999]">
        <PixelTransition ref={runnerRef} />
      </div>
      <button onClick={() => go("/about")}>About</button>
    </>
  );
}
\`\`\`

### API

- \`ref.current.flash(onCovered)\` — cover the container, run \`onCovered\`
  (swap route, mutate DOM, whatever), then reveal.
- \`ref.current.preview()\` — cover and reveal without any callback. Useful
  for tuning.

### Custom settings

Pass a \`settings\` prop to override the exported defaults:

\`\`\`tsx
<PixelTransition
  ref={runnerRef}
  settings={{ ...DEFAULT_PIXEL_TRANSITION, direction: "l-r", pixelSize: 60 }}
/>
\`\`\`

## Config

| Field | Type | Default | Notes |
| --- | --- | --- | --- |
| \`pixelSize\` | number | \`${settings.pixelSize}\` | Pixel tile size in px |
| \`coverDur\` | number | \`${settings.coverDur}\` | Per-pixel cover duration (seconds) |
| \`revealDur\` | number | \`${settings.revealDur}\` | Per-pixel reveal duration (seconds) |
| \`staggerEach\` | number | \`${settings.staggerEach}\` | Seconds between successive pixels |
| \`hold\` | number | \`${settings.hold}\` | Pause at full cover (seconds) |
| \`jitter\` | number | \`${settings.jitter}\` | 0..1 randomization of pixel order |
| \`color\` | string | \`${settings.color}\` | Pixel fill color |
| \`colorOpacity\` | number | \`${settings.colorOpacity}\` | Peak opacity (0..100) |
| \`coverEase\` | string | \`${settings.coverEase}\` | GSAP ease for the cover phase |
| \`revealEase\` | string | \`${settings.revealEase}\` | GSAP ease for the reveal phase |
| \`direction\` | WaveDirection | \`${settings.direction}\` | Wave origin/direction |
| \`showOutline\` | boolean | \`${settings.showOutline}\` | 1px outline around each pixel |

### Directions

\`tl-br\`, \`tr-bl\`, \`bl-tr\`, \`br-tl\`, \`l-r\`, \`r-l\`, \`t-b\`, \`b-t\`,
\`center-out\`, \`center-in\`, \`random\`.

## Preset

\`\`\`json
${jsonPreset(settings)}
\`\`\`
`;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportTransitionCode(settings: TransitionSettings) {
  const zip = new JSZip();
  const folder = zip.folder("pixel-transition")!;
  folder.file("PixelTransition.tsx", componentSource());
  folder.file("pixelTransitionConfig.ts", configSource(settings));
  folder.file("README.md", readmeSource(settings));
  folder.file("preset.json", jsonPreset(settings));
  const blob = await zip.generateAsync({ type: "blob" });
  downloadBlob(blob, "pixel-transition.zip");
}
