export const WAVE_DIRECTIONS = [
  { value: "tl-br", label: "Top-Left → Bottom-Right" },
  { value: "tr-bl", label: "Top-Right → Bottom-Left" },
  { value: "bl-tr", label: "Bottom-Left → Top-Right" },
  { value: "br-tl", label: "Bottom-Right → Top-Left" },
  { value: "l-r", label: "Left → Right" },
  { value: "r-l", label: "Right → Left" },
  { value: "t-b", label: "Top → Bottom" },
  { value: "b-t", label: "Bottom → Top" },
  { value: "center-out", label: "Center → Edges" },
  { value: "center-in", label: "Edges → Center" },
  { value: "random", label: "Random scatter" },
] as const;

export type WaveDirection = (typeof WAVE_DIRECTIONS)[number]["value"];

export const EASE_OPTIONS = [
  { value: "none", label: "none" },
  { value: "power1.in", label: "power1.in" },
  { value: "power1.out", label: "power1.out" },
  { value: "power1.inOut", label: "power1.inOut" },
  { value: "power2.in", label: "power2.in" },
  { value: "power2.out", label: "power2.out" },
  { value: "power2.inOut", label: "power2.inOut" },
  { value: "power3.in", label: "power3.in" },
  { value: "power3.out", label: "power3.out" },
  { value: "power3.inOut", label: "power3.inOut" },
  { value: "power4.in", label: "power4.in" },
  { value: "power4.out", label: "power4.out" },
  { value: "expo.in", label: "expo.in" },
  { value: "expo.out", label: "expo.out" },
  { value: "expo.inOut", label: "expo.inOut" },
  { value: "sine.in", label: "sine.in" },
  { value: "sine.out", label: "sine.out" },
  { value: "sine.inOut", label: "sine.inOut" },
  { value: "circ.inOut", label: "circ.inOut" },
  { value: "back.inOut(1.7)", label: "back.inOut(1.7)" },
] as const;

export type EaseOption = (typeof EASE_OPTIONS)[number]["value"];

export type TransitionSettings = {
  pixelSize: number;
  coverDur: number;
  revealDur: number;
  staggerEach: number;
  hold: number;
  jitter: number;
  color: string;
  colorOpacity: number;
  coverEase: EaseOption;
  revealEase: EaseOption;
  direction: WaveDirection;
  showOutline: boolean;
};

export const defaultTransitionSettings: TransitionSettings = {
  pixelSize: 22,
  coverDur: 0.045,
  revealDur: 0.04,
  staggerEach: 0.000357,
  hold: 0,
  jitter: 0.3,
  color: "#ffffff",
  colorOpacity: 100,
  coverEase: "power2.out",
  revealEase: "power2.in",
  direction: "tl-br",
  showOutline: false,
};

export const PRESET_OPTIONS = [
  { value: "default", label: "Default" },
  { value: "snappy", label: "Snappy" },
  { value: "cinematic", label: "Cinematic" },
  { value: "retro", label: "Retro Pixel" },
  { value: "sandstorm", label: "Sandstorm" },
  { value: "horizontal", label: "Horizontal Wipe" },
  { value: "radial", label: "Radial Burst" },
  { value: "iris", label: "Iris Close" },
  { value: "static", label: "Random Static" },
] as const;

export type PresetId = (typeof PRESET_OPTIONS)[number]["value"];

export const PRESETS: Record<PresetId, TransitionSettings> = {
  default: { ...defaultTransitionSettings },
  snappy: {
    pixelSize: 44,
    coverDur: 0.06,
    revealDur: 0.06,
    staggerEach: 0.00008,
    hold: 0,
    jitter: 0.3,
    color: "#ffffff",
    colorOpacity: 100,
    coverEase: "power2.out",
    revealEase: "power2.in",
    direction: "tl-br",
    showOutline: false,
  },
  cinematic: {
    pixelSize: 32,
    coverDur: 0.25,
    revealDur: 0.3,
    staggerEach: 0.0006,
    hold: 0.12,
    jitter: 0.2,
    color: "#000000",
    colorOpacity: 100,
    coverEase: "expo.inOut",
    revealEase: "expo.inOut",
    direction: "tl-br",
    showOutline: false,
  },
  retro: {
    pixelSize: 60,
    coverDur: 0.05,
    revealDur: 0.05,
    staggerEach: 0.001,
    hold: 0.02,
    jitter: 0.1,
    color: "#ffffff",
    colorOpacity: 100,
    coverEase: "power1.inOut",
    revealEase: "power1.inOut",
    direction: "tl-br",
    showOutline: true,
  },
  sandstorm: {
    pixelSize: 18,
    coverDur: 0.08,
    revealDur: 0.1,
    staggerEach: 0.00015,
    hold: 0.02,
    jitter: 0.95,
    color: "#ffffff",
    colorOpacity: 100,
    coverEase: "sine.inOut",
    revealEase: "sine.inOut",
    direction: "tl-br",
    showOutline: false,
  },
  horizontal: {
    pixelSize: 40,
    coverDur: 0.06,
    revealDur: 0.06,
    staggerEach: 0.0004,
    hold: 0.02,
    jitter: 0.15,
    color: "#ffffff",
    colorOpacity: 100,
    coverEase: "power2.inOut",
    revealEase: "power2.inOut",
    direction: "l-r",
    showOutline: true,
  },
  radial: {
    pixelSize: 36,
    coverDur: 0.08,
    revealDur: 0.1,
    staggerEach: 0.0003,
    hold: 0.03,
    jitter: 0.35,
    color: "#ffffff",
    colorOpacity: 100,
    coverEase: "power3.out",
    revealEase: "power3.in",
    direction: "center-out",
    showOutline: false,
  },
  iris: {
    pixelSize: 36,
    coverDur: 0.09,
    revealDur: 0.09,
    staggerEach: 0.0004,
    hold: 0.04,
    jitter: 0.2,
    color: "#000000",
    colorOpacity: 100,
    coverEase: "power2.inOut",
    revealEase: "power2.inOut",
    direction: "center-in",
    showOutline: false,
  },
  static: {
    pixelSize: 24,
    coverDur: 0.12,
    revealDur: 0.12,
    staggerEach: 0.00025,
    hold: 0,
    jitter: 0,
    color: "#ffffff",
    colorOpacity: 100,
    coverEase: "none",
    revealEase: "none",
    direction: "random",
    showOutline: false,
  },
};

// Log-scaled thickness maps inversely to staggerEach (thin = wide stagger, thick = tight).
export const STAGGER_MIN = 0.00005;
export const STAGGER_MAX = 0.003;
const STAGGER_RATIO = STAGGER_MAX / STAGGER_MIN;

export function thicknessToStagger(t: number) {
  return STAGGER_MIN * Math.pow(STAGGER_RATIO, 1 - t / 100);
}

export function staggerToThickness(s: number) {
  const clamped = Math.min(STAGGER_MAX, Math.max(STAGGER_MIN, s));
  return Math.round(
    (1 - Math.log(clamped / STAGGER_MIN) / Math.log(STAGGER_RATIO)) * 100,
  );
}
