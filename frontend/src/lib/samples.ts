import type { PortraitRig, RevealId } from "@living-ascii/shared-types";

export interface BuiltinSample {
  id: string;
  name: string;
  subtitle: string;
  url: string;
  revealId: RevealId;
  themeId: string;
  rig: PortraitRig;
}

export const BUILTIN_SAMPLES: BuiltinSample[] = [
  {
    id: "cyberpunk",
    name: "Cyberpunk Studio",
    subtitle: "Slate-teal studio · Cinematic Decode",
    url: "/demos/main-portrait.jpg",
    revealId: "cinematic",
    themeId: "original",
    rig: {
      eyes: [
        { x: 0.435, y: 0.365, w: 0.036, h: 0.022 },
        { x: 0.562, y: 0.365, w: 0.036, h: 0.022 }
      ],
      face: { x: 0.5, y: 0.39, w: 0.145, h: 0.17 },
      wind: { x: 1.0, y: -0.2 },
      source: "default",
      confidence: 1
    }
  },
  {
    id: "editorial",
    name: "Golden Hour Muse",
    subtitle: "Warm editorial · Rose Bloom",
    url: "/demos/rose-editorial.jpg",
    revealId: "roseBloom",
    themeId: "original",
    rig: {
      eyes: [
        { x: 0.435, y: 0.365, w: 0.038, h: 0.022 },
        { x: 0.565, y: 0.365, w: 0.038, h: 0.022 }
      ],
      face: { x: 0.5, y: 0.39, w: 0.145, h: 0.17 },
      wind: { x: 1.0, y: -0.2 },
      source: "default",
      confidence: 1
    }
  },
  {
    id: "neon",
    name: "Neon Digital Artist",
    subtitle: "Futuristic studio · Neon Cyan",
    url: "/demos/neon-artist.jpg",
    revealId: "auroraCurtain",
    themeId: "cyan",
    rig: {
      eyes: [
        { x: 0.435, y: 0.365, w: 0.038, h: 0.022 },
        { x: 0.565, y: 0.365, w: 0.038, h: 0.022 }
      ],
      face: { x: 0.5, y: 0.39, w: 0.145, h: 0.17 },
      wind: { x: 1.0, y: -0.2 },
      source: "default",
      confidence: 1
    }
  },
  {
    id: "amber",
    name: "Amber Retro",
    subtitle: "Warm CRT tone · Vortex Spiral",
    url: "/demos/amber-retro.jpg",
    revealId: "vortexSpiral",
    themeId: "amber",
    rig: {
      eyes: [
        { x: 0.435, y: 0.365, w: 0.038, h: 0.022 },
        { x: 0.565, y: 0.365, w: 0.038, h: 0.022 }
      ],
      face: { x: 0.5, y: 0.39, w: 0.145, h: 0.17 },
      wind: { x: 0.8, y: -0.1 },
      source: "default",
      confidence: 1
    }
  },
  {
    id: "emerald",
    name: "Emerald Muse",
    subtitle: "Silver rim light · Iris Pulse",
    url: "/demos/emerald-muse.jpg",
    revealId: "iris",
    themeId: "original",
    rig: {
      eyes: [
        { x: 0.435, y: 0.365, w: 0.038, h: 0.022 },
        { x: 0.565, y: 0.365, w: 0.038, h: 0.022 }
      ],
      face: { x: 0.5, y: 0.39, w: 0.145, h: 0.17 },
      wind: { x: -0.9, y: -0.2 },
      source: "default",
      confidence: 1
    }
  },
  {
    id: "classic",
    name: "Classic Chiaroscuro",
    subtitle: "Monochrome vector · Paper Ink",
    url: "/demos/classic-portrait.svg",
    revealId: "goldenHour",
    themeId: "paper",
    rig: {
      eyes: [
        { x: 0.435, y: 0.38, w: 0.042, h: 0.022 },
        { x: 0.565, y: 0.38, w: 0.042, h: 0.022 }
      ],
      face: { x: 0.5, y: 0.42, w: 0.16, h: 0.2 },
      wind: { x: 0.8, y: -0.15 },
      source: "default",
      confidence: 1
    }
  }
];
