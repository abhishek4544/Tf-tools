export type DitherSettings = {
  baseColor: string;
  gridColor: string;
  gridSize: number;
  dotRadius: number;
  ditherColor: string;
  radiusPercent: number;
  followDurationMs: number;
  fadeDurationMs: number;
  intensity: number;
  ditherDotSize: number;
  jitter: number;
  opacity: number;
  blobWobble: number;
  blobLobes: number;
  blobMorphMs: number;
  velocitySaturation: number;
  velocityDecayMs: number;
};

export const defaultDitherSettings: DitherSettings = {
  baseColor: "#ffffff",
  gridColor: "#d70f0f",
  gridSize: 6,
  dotRadius: 0,
  ditherColor: "#0055ff",
  radiusPercent: 0.25,
  followDurationMs: 330,
  fadeDurationMs: 420,
  intensity: 0.8,
  ditherDotSize: 2,
  jitter: 0.1,
  opacity: 0.56,
  blobWobble: 0.26,
  blobLobes: 4,
  blobMorphMs: 4200,
  velocitySaturation: 1.6,
  velocityDecayMs: 380,
};
