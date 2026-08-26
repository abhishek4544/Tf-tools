export type CompositionName =
  | "shatter"
  | "dispersion"
  | "halftone"
  | "grid-dither"
  | "multicolor-dither";

export const COMPOSITIONS: { key: CompositionName; label: string }[] = [
  { key: "shatter", label: "Shatter" },
  { key: "dispersion", label: "Dispersion" },
  { key: "halftone", label: "Halftone" },
  { key: "grid-dither", label: "Grid Dither" },
];

export type DitherAlgorithm =
  | "random"
  | "bayer"
  | "bayer4"
  | "bayer2"
  | "floyd"
  | "atkinson";
export type PixelShape = "square" | "circle" | "diamond" | "cross";
export type DitherRegion = "full" | "top" | "bottom" | "left" | "right" | "radial";
export type GridStyle = "lines" | "dots" | "squares" | "crosses";

export type DitherParams = {
  algorithm: DitherAlgorithm;
  threshold: number;
  contrast: number;
  noise: number;
  accentThreshold: number;
  accentDensity: number;
  invert: boolean;
  region: DitherRegion;
  regionAmount: number;
  regionFeather: number;
  showGrid: boolean;
  gridStyle: GridStyle;
  gridPitch: number;
  gridDotSize: number;
  gridOpacity: number;
  gridColor: string;
  lightColor: string;
  darkColor: string;
  pixelShape: PixelShape;
  levels: number;
  serpentine: boolean;
};

export type ImageFit = "cover" | "contain" | "stretch";

export type ImageTransform = {
  offsetX: number;
  offsetY: number;
  scale: number;
  fit: ImageFit;
};

export const DEFAULT_TRANSFORM: ImageTransform = {
  offsetX: 0,
  offsetY: 0,
  scale: 1,
  fit: "cover",
};

export type Params = {
  accent: string;
  background: string;
  pitch: number;
  tileScale: number;
  scatter: number;
  seed: number;
  dither: DitherParams;
  transform: ImageTransform;
  radialSize?: number; // 0..1: blend luminance-driven vs radial dot size
  radialFocus?: { cx: number; cy: number; rx: number; ry: number };
  palette?: string[];
  edgeFeather?: number; // 0..1 — soft edge fade for circular dither
};

export const DEFAULT_DITHER: DitherParams = {
  algorithm: "bayer",
  threshold: 0.5,
  contrast: 1,
  noise: 0.2,
  accentThreshold: 0.15,
  accentDensity: 0.35,
  invert: false,
  region: "full",
  regionAmount: 0.55,
  regionFeather: 0.25,
  showGrid: true,
  gridStyle: "dots",
  gridPitch: 40,
  gridDotSize: 3,
  gridOpacity: 0.35,
  gridColor: "#0027ff",
  lightColor: "#ffffff",
  darkColor: "#000000",
  pixelShape: "square",
  levels: 2,
  serpentine: true,
};

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fitContain(
  srcW: number,
  srcH: number,
  boxW: number,
  boxH: number,
): { x: number; y: number; w: number; h: number } {
  const sr = srcW / srcH;
  const br = boxW / boxH;
  let w: number;
  let h: number;
  if (sr > br) {
    w = boxW;
    h = boxW / sr;
  } else {
    h = boxH;
    w = boxH * sr;
  }
  return { x: (boxW - w) / 2, y: (boxH - h) / 2, w, h };
}

function fitCover(
  srcW: number,
  srcH: number,
  boxW: number,
  boxH: number,
): { x: number; y: number; w: number; h: number } {
  const sr = srcW / srcH;
  const br = boxW / boxH;
  let w: number;
  let h: number;
  if (sr > br) {
    h = boxH;
    w = boxH * sr;
  } else {
    w = boxW;
    h = boxW / sr;
  }
  return { x: (boxW - w) / 2, y: (boxH - h) / 2, w, h };
}

function sampleGrid(
  image: HTMLImageElement,
  cols: number,
  rows: number,
  rect?: { x: number; y: number; w: number; h: number },
): { data: Uint8ClampedArray; cols: number; rows: number } {
  const c = document.createElement("canvas");
  c.width = cols;
  c.height = rows;
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingEnabled = true;
  const fit = rect ?? fitCover(image.naturalWidth, image.naturalHeight, cols, rows);
  ctx.drawImage(image, fit.x, fit.y, fit.w, fit.h);
  return { data: ctx.getImageData(0, 0, cols, rows).data, cols, rows };
}

function transformedRect(
  image: HTMLImageElement,
  boxW: number,
  boxH: number,
  t: ImageTransform,
  mode: "contain" | "cover",
): { x: number; y: number; w: number; h: number } {
  const base =
    mode === "cover"
      ? fitCover(image.naturalWidth, image.naturalHeight, boxW, boxH)
      : fitContain(image.naturalWidth, image.naturalHeight, boxW, boxH);
  const w = base.w * t.scale;
  const h = base.h * t.scale;
  const x = base.x + (base.w - w) / 2 + t.offsetX;
  const y = base.y + (base.h - h) / 2 + t.offsetY;
  return { x, y, w, h };
}

function luminance(r: number, g: number, b: number): number {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

export type ClipRect = { x: number; y: number; w: number; h: number };

export function drawComposition(
  ctx: CanvasRenderingContext2D,
  name: CompositionName,
  W: number,
  H: number,
  image: HTMLImageElement,
  params: Params,
  options?: { clipRect?: ClipRect; skipBackground?: boolean },
) {
  const off = document.createElement("canvas");
  off.width = W;
  off.height = H;
  const octx = off.getContext("2d")!;
  if (!options?.skipBackground) {
    octx.fillStyle = params.background;
    octx.fillRect(0, 0, W, H);
  }
  switch (name) {
    case "shatter":
      shatter(octx, W, H, image, params);
      break;
    case "dispersion":
      dispersion(octx, W, H, image, params);
      break;
    case "halftone":
      halftone(octx, W, H, image, params);
      break;
    case "grid-dither":
      gridDither(octx, W, H, image, params);
      break;
    case "multicolor-dither":
      multicolorDither(octx, W, H, image, params);
      break;
  }
  if (options?.clipRect) {
    const r = options.clipRect;
    ctx.save();
    ctx.beginPath();
    ctx.rect(r.x, r.y, r.w, r.h);
    ctx.clip();
    ctx.drawImage(off, 0, 0);
    ctx.restore();
  } else {
    ctx.drawImage(off, 0, 0);
  }
}

function shatter(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  image: HTMLImageElement,
  p: Params,
) {
  const pitch = Math.max(4, p.pitch);
  const tile = Math.max(1, pitch * p.tileScale);
  const inset = (pitch - tile) / 2;
  const cols = Math.ceil(W / pitch);
  const rows = Math.ceil(H / pitch);
  const rnd = mulberry32(p.seed);

  // Scatter is now a clean accent-tile overlay. It layers ON TOP of whatever
  // is beneath (image, background, another effect). No image cropping/copying
  // is done — the underlying image is left untouched so the composition
  // stays polished and on-brand.
  const cx = W / 2;
  const cy = H / 2;
  const halfW = W * 0.5;
  const halfH = H * 0.5;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cellX = c * pitch;
      const cellY = r * pitch;
      // Distance from center, normalized to [0..~1] at edges
      const dx = Math.abs(cellX + pitch / 2 - cx) / halfW;
      const dy = Math.abs(cellY + pitch / 2 - cy) / halfH;
      const dist = Math.max(dx, dy); // rectangular falloff — denser at edges
      const prob = Math.max(0, dist * dist * p.scatter);
      if (rnd() > prob) continue;
      ctx.fillStyle = p.accent;
      drawPixel(ctx, cellX + inset, cellY + inset, tile, "square");
    }
  }
}

function dispersion(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  image: HTMLImageElement,
  p: Params,
) {
  ctx.fillStyle = p.accent;
  ctx.fillRect(0, 0, W, H);

  const pitch = Math.max(4, p.pitch);
  const tile = Math.max(1, pitch * p.tileScale);
  const inset = (pitch - tile) / 2;
  const cols = Math.ceil(W / pitch);
  const rows = Math.ceil(H / pitch);
  const rnd = mulberry32(p.seed);

  const base = fitContain(image.naturalWidth, image.naturalHeight, W * 0.7, H * 0.9);
  const fit = {
    w: base.w * p.transform.scale,
    h: base.h * p.transform.scale,
    x: 0,
    y: 0,
  };
  const cx = (W - fit.w) / 2 + p.transform.offsetX;
  const cy = (H - fit.h) / 2 + p.transform.offsetY;

  const imgCanvas = document.createElement("canvas");
  imgCanvas.width = Math.max(1, fit.w);
  imgCanvas.height = Math.max(1, fit.h);
  imgCanvas.getContext("2d")!.drawImage(image, 0, 0, fit.w, fit.h);
  ctx.drawImage(imgCanvas, cx, cy);

  const scatterZone = pitch * 8;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cellX = c * pitch;
      const cellY = r * pitch;
      const x = cellX + inset;
      const y = cellY + inset;
      const nearestX = Math.max(cx, Math.min(cx + fit.w, cellX));
      const nearestY = Math.max(cy, Math.min(cy + fit.h, cellY));
      const dist = Math.hypot(cellX - nearestX, cellY - nearestY);
      if (dist === 0) continue;
      const inside =
        cellX + pitch > cx && cellX < cx + fit.w && cellY + pitch > cy && cellY < cy + fit.h;

      const shatterProb = Math.max(0, p.scatter * (1 - dist / scatterZone));
      if (rnd() > shatterProb) continue;

      const which = rnd();
      if (inside) {
        if (which < 0.5) {
          ctx.fillStyle = p.background;
          ctx.fillRect(x, y, tile, tile);
        } else {
          drawDotBlock(ctx, x, y, tile, "#000000");
        }
      } else {
        if (which < 0.45) {
          ctx.fillStyle = p.background;
          ctx.fillRect(x, y, tile, tile);
        } else if (which < 0.75) {
          drawDotBlock(ctx, x, y, tile, p.background);
        } else {
          const sx = Math.max(0, Math.min(fit.w - tile, cellX - cx));
          const sy = Math.max(0, Math.min(fit.h - tile, cellY - cy));
          if (sx > 0 && sy > 0 && sx < fit.w - tile && sy < fit.h - tile) {
            ctx.drawImage(imgCanvas, sx, sy, tile, tile, x, y, tile, tile);
          } else {
            ctx.fillStyle = p.background;
            ctx.fillRect(x, y, tile, tile);
          }
        }
      }
    }
  }
}

function drawDotBlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  block: number,
  color: string,
) {
  const dot = Math.max(2, Math.floor(block / 6));
  const step = Math.max(dot * 2, Math.floor(block / 3));
  ctx.fillStyle = color;
  for (let dy = 0; dy < block; dy += step) {
    for (let dx = 0; dx < block; dx += step) {
      ctx.fillRect(x + dx, y + dy, dot, dot);
    }
  }
}

function halftone(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  image: HTMLImageElement,
  p: Params,
) {
  const pitch = Math.max(3, p.pitch);
  const maxTile = pitch * p.tileScale;
  const cols = Math.ceil(W / pitch);
  const rows = Math.ceil(H / pitch);
  const rectFull = transformedRect(image, W, H, p.transform, "cover");
  const rectGrid = {
    x: (rectFull.x / W) * cols,
    y: (rectFull.y / H) * rows,
    w: (rectFull.w / W) * cols,
    h: (rectFull.h / H) * rows,
  };
  const grid = sampleGrid(image, cols, rows, rectGrid);

  const radialSize = Math.max(0, Math.min(1, p.radialSize ?? 0));
  const focus = p.radialFocus ?? {
    cx: W / 2,
    cy: H / 2,
    rx: W / 2,
    ry: H / 2,
  };
  const invRx = focus.rx > 0 ? 1 / focus.rx : 0;
  const invRy = focus.ry > 0 ? 1 / focus.ry : 0;

  ctx.fillStyle = p.accent;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = (r * cols + c) * 4;
      const lum = luminance(grid.data[i], grid.data[i + 1], grid.data[i + 2]);
      const cx = c * pitch + pitch / 2;
      const cy = r * pitch + pitch / 2;

      // Distance from focus, normalized to focus radii
      const dx = (cx - focus.cx) * invRx;
      const dy = (cy - focus.cy) * invRy;
      const dist = Math.hypot(dx, dy);

      // Edge feather: dots inside the focus keep full size; toward the edge (dist -> 1) they fade
      const feather = Math.max(0.001, Math.min(1, p.edgeFeather ?? 0));
      const edgeMask =
        feather > 0
          ? 1 - Math.min(1, Math.max(0, (dist - (1 - feather)) / feather))
          : dist <= 1
            ? 1
            : 0;

      const clampedDist = Math.min(1, dist);
      const radial = 1 - clampedDist;

      let sizeFactor: number;
      if (radialSize === 0) {
        sizeFactor = lum;
      } else {
        sizeFactor = (1 - radialSize) * lum + radialSize * radial;
      }
      const size = Math.max(0, sizeFactor) * maxTile * edgeMask;
      if (size < 0.5) continue;
      ctx.beginPath();
      ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const s = hex.replace("#", "");
  const n =
    s.length === 3
      ? parseInt(
          s
            .split("")
            .map((c) => c + c)
            .join(""),
          16,
        )
      : parseInt(s, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function drawBackgroundGrid(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  d: DitherParams,
) {
  const pitch = Math.max(4, d.gridPitch);
  const { r, g, b } = hexToRgb(d.gridColor);
  const rgba = (a: number) => `rgba(${r},${g},${b},${a})`;
  if (d.gridStyle === "lines") {
    ctx.strokeStyle = rgba(d.gridOpacity);
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += pitch) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, H);
      ctx.stroke();
    }
    for (let y = 0; y <= H; y += pitch) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(W, y + 0.5);
      ctx.stroke();
    }
    return;
  }
  const size = Math.max(1, d.gridDotSize);
  ctx.fillStyle = rgba(d.gridOpacity);
  ctx.strokeStyle = rgba(d.gridOpacity);
  for (let y = pitch; y < H; y += pitch) {
    for (let x = pitch; x < W; x += pitch) {
      if (d.gridStyle === "dots") {
        ctx.beginPath();
        ctx.arc(x, y, size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.gridStyle === "squares") {
        ctx.fillRect(x - size / 2, y - size / 2, size, size);
      } else {
        ctx.lineWidth = Math.max(1, size / 3);
        ctx.beginPath();
        ctx.moveTo(x - size / 2, y);
        ctx.lineTo(x + size / 2, y);
        ctx.moveTo(x, y - size / 2);
        ctx.lineTo(x, y + size / 2);
        ctx.stroke();
      }
    }
  }
}

const BAYER_2 = [
  [0, 2],
  [3, 1],
].map((row) => row.map((v) => (v + 0.5) / 4));

const BAYER_4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
].map((row) => row.map((v) => (v + 0.5) / 16));

function drawPixel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tile: number,
  shape: PixelShape,
) {
  if (shape === "square") {
    ctx.fillRect(x, y, tile, tile);
  } else if (shape === "circle") {
    ctx.beginPath();
    ctx.arc(x + tile / 2, y + tile / 2, tile / 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (shape === "diamond") {
    const cx = x + tile / 2;
    const cy = y + tile / 2;
    const s = tile / 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - s);
    ctx.lineTo(cx + s, cy);
    ctx.lineTo(cx, cy + s);
    ctx.lineTo(cx - s, cy);
    ctx.closePath();
    ctx.fill();
  } else {
    // cross
    const arm = Math.max(1, tile * 0.28);
    ctx.fillRect(x, y + (tile - arm) / 2, tile, arm);
    ctx.fillRect(x + (tile - arm) / 2, y, arm, tile);
  }
}

const BAYER_8 = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
].map((row) => row.map((v) => (v + 0.5) / 64));

function regionMask(
  region: DitherRegion,
  amount: number,
  feather: number,
  x: number,
  y: number,
  cols: number,
  rows: number,
): number {
  const nx = cols > 1 ? x / (cols - 1) : 0;
  const ny = rows > 1 ? y / (rows - 1) : 0;
  const f = Math.max(0.001, feather);
  const step = (t: number, edge: number) =>
    Math.min(1, Math.max(0, (t - (edge - f)) / f));
  switch (region) {
    case "full":
      return 1;
    case "top":
      return step(1 - ny, amount);
    case "bottom":
      return step(ny, 1 - amount);
    case "left":
      return step(1 - nx, amount);
    case "right":
      return step(nx, 1 - amount);
    case "radial": {
      const d = Math.hypot(nx - 0.5, ny - 0.5) * 2;
      return step(d, 1 - amount);
    }
  }
}

function gridDither(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  image: HTMLImageElement,
  p: Params,
) {
  const d = p.dither;
  const pitch = Math.max(2, p.pitch);
  const tile = Math.max(1, pitch * p.tileScale);
  const inset = (pitch - tile) / 2;

  if (d.showGrid) {
    drawBackgroundGrid(ctx, W, H, d);
  }

  const cols = Math.ceil(W / pitch);
  const rows = Math.ceil(H / pitch);
  const rectFull = transformedRect(image, W, H, p.transform, "cover");
  const rectGrid = {
    x: (rectFull.x / W) * cols,
    y: (rectFull.y / H) * rows,
    w: (rectFull.w / W) * cols,
    h: (rectFull.h / H) * rows,
  };
  const grid = sampleGrid(image, cols, rows, rectGrid);
  const rnd = mulberry32(p.seed);

  // Precompute luminance grid with contrast
  const lumMap = new Float32Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = (r * cols + c) * 4;
      let lum = luminance(grid.data[i], grid.data[i + 1], grid.data[i + 2]);
      lum = (lum - 0.5) * d.contrast + 0.5;
      if (d.invert) lum = 1 - lum;
      lumMap[r * cols + c] = Math.max(0, Math.min(1, lum));
    }
  }

  const levels = Math.max(2, Math.min(16, d.levels));
  const quantize = (v: number) =>
    Math.round(Math.max(0, Math.min(1, v)) * (levels - 1)) / (levels - 1);

  // outputTone: quantized 0..1 value per cell; -1 = skipped
  const outputTone = new Float32Array(cols * rows);
  outputTone.fill(-1);

  const applyError = (idx: number, err: number, factor: number) => {
    if (idx < 0 || idx >= cols * rows) return;
    lumMap[idx] += err * factor;
  };

  const runError = (algo: DitherAlgorithm) => {
    for (let r = 0; r < rows; r++) {
      const rev = d.serpentine && r % 2 === 1;
      const start = rev ? cols - 1 : 0;
      const end = rev ? -1 : cols;
      const step = rev ? -1 : 1;
      for (let c = start; c !== end; c += step) {
        const idx = r * cols + c;
        const old = lumMap[idx];
        const q = quantize(old);
        outputTone[idx] = q;
        const err = old - q;
        if (algo === "floyd") {
          if (c + step >= 0 && c + step < cols) applyError(idx + step, err, 7 / 16);
          if (r + 1 < rows) {
            if (c - step >= 0 && c - step < cols) applyError(idx + cols - step, err, 3 / 16);
            applyError(idx + cols, err, 5 / 16);
            if (c + step >= 0 && c + step < cols) applyError(idx + cols + step, err, 1 / 16);
          }
        } else {
          // atkinson (1/8 each to 6 cells)
          const f = 1 / 8;
          if (c + step >= 0 && c + step < cols) applyError(idx + step, err, f);
          if (c + 2 * step >= 0 && c + 2 * step < cols) applyError(idx + 2 * step, err, f);
          if (r + 1 < rows) {
            if (c - step >= 0 && c - step < cols) applyError(idx + cols - step, err, f);
            applyError(idx + cols, err, f);
            if (c + step >= 0 && c + step < cols) applyError(idx + cols + step, err, f);
          }
          if (r + 2 < rows) applyError(idx + 2 * cols, err, f);
        }
      }
    }
  };

  if (d.algorithm === "floyd" || d.algorithm === "atkinson") {
    runError(d.algorithm);
  } else {
    // Ordered / random
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const lum = lumMap[idx];
        let bias = 0;
        if (d.algorithm === "bayer") bias = (BAYER_8[r % 8][c % 8] - 0.5) * 0.9;
        else if (d.algorithm === "bayer4") bias = (BAYER_4[r % 4][c % 4] - 0.5) * 0.9;
        else if (d.algorithm === "bayer2") bias = (BAYER_2[r % 2][c % 2] - 0.5) * 0.9;
        else bias = (rnd() - 0.5) * d.noise * 1.4;
        outputTone[idx] = quantize(lum + bias * (1 - 1 / levels));
      }
    }
  }

  // Region mask: cells outside region marked as skip (tone = -1)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const m = regionMask(d.region, d.regionAmount, d.regionFeather, c, r, cols, rows);
      if (m < rnd()) outputTone[idx] = -1;
    }
  }

  // Accent pass: darkest tone cells randomly become accent
  const accentMask = new Uint8Array(cols * rows);
  if (d.accentDensity > 0) {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        if (outputTone[idx] < 0) continue;
        const lum = Math.max(0, Math.min(1, lumMap[idx]));
        if (lum < d.accentThreshold && rnd() < d.accentDensity) accentMask[idx] = 1;
      }
    }
  }

  // Draw with interpolation between darkColor and lightColor + accent overrides
  const dark = hexToRgb(d.darkColor);
  const light = hexToRgb(d.lightColor);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const tone = outputTone[idx];
      if (tone < 0) continue;
      // Skip pixels that would be fully "background" (dark cell at tone 0 renders darkColor,
      // but if lightColor = white and tone = 1 = light we draw it too).
      const x = c * pitch + inset;
      const y = r * pitch + inset;
      if (accentMask[idx]) {
        ctx.fillStyle = p.accent;
      } else {
        const rr = Math.round(dark.r + (light.r - dark.r) * tone);
        const gg = Math.round(dark.g + (light.g - dark.g) * tone);
        const bb = Math.round(dark.b + (light.b - dark.b) * tone);
        ctx.fillStyle = `rgb(${rr},${gg},${bb})`;
      }
      drawPixel(ctx, x, y, tile, d.pixelShape);
    }
  }
}

function multicolorDither(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  image: HTMLImageElement,
  p: Params,
) {
  const pitch = Math.max(3, p.pitch);
  const tile = Math.max(1, pitch * p.tileScale);
  const inset = (pitch - tile) / 2;
  const cols = Math.ceil(W / pitch);
  const rows = Math.ceil(H / pitch);
  const rectFull = transformedRect(image, W, H, p.transform, "cover");
  const rectGrid = {
    x: (rectFull.x / W) * cols,
    y: (rectFull.y / H) * rows,
    w: (rectFull.w / W) * cols,
    h: (rectFull.h / H) * rows,
  };
  const grid = sampleGrid(image, cols, rows, rectGrid);

  const palette = (p.palette && p.palette.length >= 2 ? p.palette : ["#000000", "#ffffff"]).map(
    hexToRgb,
  );
  const rnd = mulberry32(p.seed);
  const nearest = (r: number, g: number, b: number, jitter: number) => {
    let best = 0;
    let bestD = Infinity;
    const jr = jitter * 40;
    const rj = r + (rnd() - 0.5) * jr;
    const gj = g + (rnd() - 0.5) * jr;
    const bj = b + (rnd() - 0.5) * jr;
    for (let i = 0; i < palette.length; i++) {
      const dr = palette[i].r - rj;
      const dg = palette[i].g - gj;
      const db = palette[i].b - bj;
      const d = dr * dr + dg * dg + db * db;
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    return palette[best];
  };

  const jitter = Math.max(0, Math.min(1, p.dither.noise));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = (r * cols + c) * 4;
      const rr = grid.data[i];
      const gg = grid.data[i + 1];
      const bb = grid.data[i + 2];
      const col = nearest(rr, gg, bb, jitter);
      ctx.fillStyle = `rgb(${col.r},${col.g},${col.b})`;
      const x = c * pitch + inset;
      const y = r * pitch + inset;
      drawPixel(ctx, x, y, tile, p.dither.pixelShape);
    }
  }
}

export function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(e);
    };
    img.src = url;
  });
}
