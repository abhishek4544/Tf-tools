import {
  DEFAULT_DITHER,
  DEFAULT_TRANSFORM,
  type CompositionName,
  type DitherAlgorithm,
  type DitherRegion,
  type GridStyle,
  type ImageFit,
  type Params,
  type PixelShape,
} from "./compositions";

export const CANVAS_SIZES = [
  { value: "1080x1080", label: "Square 1080×1080" },
  { value: "1080x1350", label: "Portrait 1080×1350" },
  { value: "1200x630", label: "OG 1200×630" },
  { value: "1600x900", label: "Blog 1600×900" },
  { value: "2048x2048", label: "Large 2048×2048" },
] as const;

export type CanvasSize = (typeof CANVAS_SIZES)[number]["value"];

export function parseCanvasSize(v: CanvasSize): { width: number; height: number } {
  const [w, h] = v.split("x").map(Number);
  return { width: w, height: h };
}

export const COMPOSITION_OPTIONS: { value: CompositionName; label: string }[] = [
  { value: "shatter", label: "Shatter" },
  { value: "dispersion", label: "Dispersion" },
  { value: "halftone", label: "Halftone" },
  { value: "grid-dither", label: "Grid Dither" },
  { value: "multicolor-dither", label: "Multicolor Dither" },
];

export const ALGORITHM_OPTIONS: { value: DitherAlgorithm; label: string }[] = [
  { value: "bayer", label: "Bayer 8×8" },
  { value: "bayer4", label: "Bayer 4×4" },
  { value: "bayer2", label: "Bayer 2×2" },
  { value: "floyd", label: "Floyd–Steinberg" },
  { value: "atkinson", label: "Atkinson" },
  { value: "random", label: "Random" },
];

export const REGION_OPTIONS: { value: DitherRegion; label: string }[] = [
  { value: "full", label: "Full" },
  { value: "top", label: "Top" },
  { value: "bottom", label: "Bottom" },
  { value: "left", label: "Left" },
  { value: "right", label: "Right" },
  { value: "radial", label: "Radial" },
];

export const GRID_STYLE_OPTIONS: { value: GridStyle; label: string }[] = [
  { value: "dots", label: "Dots" },
  { value: "lines", label: "Lines" },
  { value: "squares", label: "Squares" },
  { value: "crosses", label: "Crosses" },
];

export const PIXEL_SHAPE_OPTIONS: { value: PixelShape; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "circle", label: "Circle" },
  { value: "diamond", label: "Diamond" },
  { value: "cross", label: "Cross" },
];

export const FIT_OPTIONS: { value: ImageFit; label: string }[] = [
  { value: "cover", label: "Cover" },
  { value: "contain", label: "Contain" },
  { value: "stretch", label: "Stretch" },
];

export const BLEND_MODES = [
  { value: "source-over", label: "Normal" },
  { value: "multiply", label: "Multiply" },
  { value: "screen", label: "Screen" },
  { value: "overlay", label: "Overlay" },
  { value: "darken", label: "Darken" },
  { value: "lighten", label: "Lighten" },
  { value: "color-dodge", label: "Color dodge" },
  { value: "color-burn", label: "Color burn" },
  { value: "hard-light", label: "Hard light" },
  { value: "soft-light", label: "Soft light" },
  { value: "difference", label: "Difference" },
  { value: "exclusion", label: "Exclusion" },
] as const;

export type BlendMode = (typeof BLEND_MODES)[number]["value"];

export type AssetEffectSettings = {
  composition: CompositionName;
  canvasSize: CanvasSize;
  params: Params;
};

export const DEFAULT_IMAGE_URL = "/asset-effects/default.webp";
export const DEFAULT_IMAGE_FILENAME = "default";

export const defaultAssetEffectSettings: AssetEffectSettings = {
  composition: "grid-dither",
  canvasSize: "1080x1080",
  params: {
    accent: "#0027ff",
    background: "#ffffff",
    pitch: 4,
    tileScale: 0.48,
    scatter: 0.6,
    seed: 1,
    dither: {
      ...DEFAULT_DITHER,
      threshold: 0.17,
      contrast: 0.65,
      noise: 0.25,
      levels: 2,
      serpentine: true,
      invert: false,
      accentThreshold: 0.43,
      accentDensity: 0.46,
      regionAmount: 0.3,
      regionFeather: 0.25,
      showGrid: true,
      gridStyle: "dots",
      gridColor: "#0027ff",
    },
    transform: { ...DEFAULT_TRANSFORM },
    radialSize: 0,
    edgeFeather: 0,
    palette: ["#0027ff", "#f97316", "#22c55e", "#ffffff", "#000000"],
  },
};
