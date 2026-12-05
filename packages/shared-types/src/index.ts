export type MediaSource =
  | { type: "image"; file: File }
  | { type: "video"; file: File }
  | { type: "gif"; file: File }
  | { type: "webcam"; stream: MediaStream }
  | { type: "url"; url: string; label?: string };

export type RendererKind = "webgpu" | "webgl2" | "canvas2d";

export type ColorMode =
  | "original"
  | "grayscale"
  | "monochrome"
  | "duotone"
  | "custom"
  | "edge-only";

export type ShaderMode =
  | "living"
  | "matrix"
  | "glitch"
  | "wave"
  | "audio";

export type RevealCategory = "romantic" | "cinematic" | "digital";

export type RevealId =
  | "roseBloom"
  | "starlightHeart"
  | "petalDrift"
  | "romanticEmbers"
  | "fadeIn"
  | "fadeOut"
  | "fadeLoop"
  | "auroraCurtain"
  | "goldenHour"
  | "vortexSpiral"
  | "pixelateResolve"
  | "cinematic"
  | "iris"
  | "scanline"
  | "cascade"
  | "assemble";

export interface MappingSettings {
  luminanceWeight: number;
  edgeWeight: number;
  gamma: number;
  shadowLift: number;
  contrast: number;
  sharpening: number;
}

export interface ASCIITheme {
  id: string;
  name: string;
  foreground: string;
  background: string;
  accent: string;
  glow: string;
  particleColor: string;
  shadowColor: string;
  isPaper?: boolean;
  isCustom?: boolean;
}

export interface NormalizedEllipse {
  x: number;
  y: number;
  w: number;
  h: number;
  rotation?: number;
}

export interface PortraitRig {
  eyes: [NormalizedEllipse, NormalizedEllipse];
  face: NormalizedEllipse;
  wind: { x: number; y: number };
  bodyRegion?: { topY: number; halfWidth: number };
  hairRegion?: { maxY: number };
  source: "default" | "auto-detected" | "mediapipe" | "manual-3click" | "debug-edit";
  confidence: number;
}

export interface Shockwave {
  x: number;
  y: number;
  startTime: number;
  active: boolean;
}

export interface PortraitAnimationState {
  timestamp: number;
  blinkPhase: number;
  eyeTargetX: number;
  eyeTargetY: number;
  breathingPhase: number;
  hairWindStrength: number;
  cursorPosition: { x: number; y: number; active: boolean };
  spotlightStrength: number;
  shockwaves: Shockwave[];
}

export interface AudioMetrics {
  bass: number;
  mid: number;
  treble: number;
  overall: number;
  active: boolean;
}

export interface RenderSettings {
  cellSize: number; // 4..18 px
  rampId: string;
  customRamp: string;
  phraseText: string;
  mapping: MappingSettings;
  colorMode: ColorMode;
  theme: ASCIITheme;
  glow: number;
  cutoutEnabled: boolean;
  cutoutTolerance: number;
  cutoutFeather: number;
  shaderMode: ShaderMode;
  revealId: RevealId;
  revealDuration: number;
  revealLoop: boolean;
  motionScale: number;
  blinkEnabled: boolean;
  eyeTrackingEnabled: boolean;
  breathingEnabled: boolean;
  windEnabled: boolean;
  spotlightEnabled: boolean;
  repulsionEnabled: boolean;
  reduceFlashing: boolean;
  debugOverlay: boolean;
  rig: PortraitRig;
  audio: AudioMetrics;
}

export interface ASCIICell {
  col: number;
  row: number;
  nx: number;
  ny: number;
  r: number;
  g: number;
  b: number;
  lum: number;
  edge: number;
  alpha: number;
  ch: string;
  isHair: boolean;
  isBody: boolean;
  eyeIndex: -1 | 0 | 1;
  eyeRelX: number;
  eyeRelY: number;
  seed: number;
}

export interface ASCIIGrid {
  cols: number;
  rows: number;
  cellW: number;
  cellH: number;
  drawX: number;
  drawY: number;
  drawW: number;
  drawH: number;
  cells: (ASCIICell | null)[];
}

export interface ASCIIRenderer {
  readonly kind: RendererKind;
  initialize(canvas: HTMLCanvasElement): Promise<void>;
  loadSource(source: MediaSource): Promise<void>;
  updateSettings(settings: RenderSettings): void;
  render(timestamp: number): void;
  pause(): void;
  resume(): void;
  captureFrame(scale?: number, transparent?: boolean): Promise<Blob>;
  getGrid(): ASCIIGrid | null;
  destroy(): void;
}

export interface GiftConfig {
  id: string;
  recipientName: string;
  senderName: string;
  dedication: string;
  revealId: RevealId;
  themeId: string;
  createdAt: string;
  expiresAt?: string;
  hasPassword?: boolean;
}
