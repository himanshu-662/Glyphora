import type { ASCIITheme, MappingSettings, RenderSettings, PortraitRig } from "@living-ascii/shared-types";

export interface CharacterRampPreset {
  id: string;
  name: string;
  chars: string;
}

export const CHARACTER_RAMPS: CharacterRampPreset[] = [
  {
    id: "ascii-rich",
    name: "ASCII (Rich)",
    chars: " .'`^\",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$"
  },
  {
    id: "minimal",
    name: "Minimal",
    chars: " .:-=+*#%@"
  },
  {
    id: "braille",
    name: "Braille",
    chars: " ⠄⠤⠦⠶⠾⠽⠻⠟⠯⠷⠿"
  },
  {
    id: "blocks",
    name: "Block Elements",
    chars: " ░▒▓█"
  },
  {
    id: "romantic",
    name: "Romantic",
    chars: " ·⋆✿❀❋✧✦♡♥"
  },
  {
    id: "unicode-geo",
    name: "Unicode Geometric",
    chars: " ·∘○◎●◇◆◈■"
  },
  {
    id: "phrase",
    name: "Words & Phrases (Text Flow)",
    chars: " .:-=+*#%@"
  }
];

export const BUILTIN_THEMES: ASCIITheme[] = [
  {
    id: "original",
    name: "Original Color",
    foreground: "#e8ecf1",
    background: "#050608",
    accent: "#00f5d4",
    glow: "#00f5d4",
    particleColor: "#00f5d4",
    shadowColor: "#020304"
  },
  {
    id: "cyan",
    name: "Neon Cyan",
    foreground: "#00f5d4",
    background: "#04080e",
    accent: "#00bbf9",
    glow: "#00f5d4",
    particleColor: "#6fffe9",
    shadowColor: "#02050a"
  },
  {
    id: "matrix",
    name: "Matrix Green",
    foreground: "#00ff66",
    background: "#020804",
    accent: "#4dff99",
    glow: "#00ff66",
    particleColor: "#80ffb3",
    shadowColor: "#010402"
  },
  {
    id: "amber",
    name: "Amber CRT",
    foreground: "#ffb000",
    background: "#0a0602",
    accent: "#ffd166",
    glow: "#ff9f1c",
    particleColor: "#ffd166",
    shadowColor: "#050301"
  },
  {
    id: "paper",
    name: "Paper Ink",
    foreground: "#1a1a1a",
    background: "#f4f1ea",
    accent: "#2d2a26",
    glow: "#000000",
    particleColor: "#4a453e",
    shadowColor: "#d8d3c8",
    isPaper: true
  },
  {
    id: "rose-gold",
    name: "Rose Gold",
    foreground: "#ffb6c1",
    background: "#0b0508",
    accent: "#f4a261",
    glow: "#ff8fab",
    particleColor: "#ffd6e0",
    shadowColor: "#050204"
  }
];

export const DEFAULT_MAPPING: MappingSettings = {
  luminanceWeight: 0.85,
  edgeWeight: 0.35,
  gamma: 0.88,
  shadowLift: 0.1,
  contrast: 1.35,
  sharpening: 0.75
};

export const DEFAULT_RIG: PortraitRig = {
  eyes: [
    { x: 0.435, y: 0.365, w: 0.038, h: 0.022 },
    { x: 0.565, y: 0.365, w: 0.038, h: 0.022 }
  ],
  face: { x: 0.5, y: 0.39, w: 0.145, h: 0.17 },
  wind: { x: 1.0, y: -0.2 },
  source: "default",
  confidence: 1
};

export function createDefaultSettings(): RenderSettings {
  return {
    cellSize: 6,
    rampId: "minimal",
    customRamp: CHARACTER_RAMPS[1]!.chars,
    phraseText: "EVERY MOMENT WITH YOU FEELS LIKE A CONSTELLATION · LIVING ASCII · ",
    mapping: { ...DEFAULT_MAPPING },
    colorMode: "original",
    theme: BUILTIN_THEMES[0]!,
    glow: 0.22,
    cutoutEnabled: true,
    cutoutTolerance: 0.86,
    cutoutFeather: 0.06,
    shaderMode: "living",
    revealId: "roseBloom",
    revealDuration: 3200,
    revealLoop: false,
    motionScale: 1.0,
    blinkEnabled: true,
    eyeTrackingEnabled: true,
    breathingEnabled: true,
    windEnabled: true,
    spotlightEnabled: true,
    repulsionEnabled: true,
    reduceFlashing: false,
    debugOverlay: false,
    rig: {
      eyes: [
        { ...DEFAULT_RIG.eyes[0] },
        { ...DEFAULT_RIG.eyes[1] }
      ],
      face: { ...DEFAULT_RIG.face },
      wind: { ...DEFAULT_RIG.wind },
      source: DEFAULT_RIG.source,
      confidence: DEFAULT_RIG.confidence
    },
    audio: {
      bass: 0,
      mid: 0,
      treble: 0,
      overall: 0,
      active: false
    }
  };
}

export function getActiveRampChars(settings: RenderSettings): string {
  if (settings.rampId === "custom" && settings.customRamp.trim().length >= 2) {
    return settings.customRamp;
  }
  const found = CHARACTER_RAMPS.find((r) => r.id === settings.rampId);
  return found ? found.chars : CHARACTER_RAMPS[1]!.chars;
}
