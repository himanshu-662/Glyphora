import { create } from "zustand";
import type {
  ASCIITheme,
  AudioMetrics,
  ColorMode,
  PortraitRig,
  RenderSettings,
  RendererKind,
  RevealId,
  ShaderMode
} from "@living-ascii/shared-types";
import { BUILTIN_THEMES, createDefaultSettings } from "@living-ascii/ascii-engine";
import { loadCustomThemes, saveCustomThemes, saveSessionProject } from "@living-ascii/storage";

export type StudioTab =
  | "media"
  | "render"
  | "animate"
  | "themes"
  | "calibrate"
  | "export"
  | "gift"
  | "gallery"
  | "account";

interface StudioStore {
  settings: RenderSettings;
  hudOpen: boolean;
  activeTab: StudioTab;
  rendererKind: RendererKind;
  fps: number;
  sourceLabel: string;
  customThemes: ASCIITheme[];
  paused: boolean;
  calibratingStep: number | null;
  toast: string | null;

  setHudOpen: (open: boolean) => void;
  toggleHud: () => void;
  setActiveTab: (tab: StudioTab) => void;
  setRendererKind: (kind: RendererKind) => void;
  setFps: (fps: number) => void;
  setSourceLabel: (label: string) => void;
  setPaused: (paused: boolean) => void;
  setCalibratingStep: (step: number | null) => void;
  setToast: (msg: string | null) => void;

  updateSettings: (partial: Partial<RenderSettings>) => void;
  updateMapping: (partial: Partial<RenderSettings["mapping"]>) => void;
  updateRig: (rig: PortraitRig) => void;
  setTheme: (theme: ASCIITheme) => void;
  setColorMode: (mode: ColorMode) => void;
  setShaderMode: (mode: ShaderMode) => void;
  setRevealId: (id: RevealId) => void;
  setAudioMetrics: (audio: AudioMetrics) => void;
  addCustomTheme: (theme: ASCIITheme) => void;
  deleteCustomTheme: (id: string) => void;
  hydrateCustomThemes: () => void;
  resetAll: () => void;
}

export const useStudioStore = create<StudioStore>((set, get) => ({
  settings: createDefaultSettings(),
  hudOpen: false, // Distraction-free stage on initial load
  activeTab: "animate",
  rendererKind: "webgl2",
  fps: 60,
  sourceLabel: "DEMO",
  customThemes: [],
  paused: false,
  calibratingStep: null,
  toast: null,

  setHudOpen: (open) => set({ hudOpen: open }),
  toggleHud: () => set((s) => ({ hudOpen: !s.hudOpen })),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setRendererKind: (kind) => set({ rendererKind: kind }),
  setFps: (fps) => set({ fps }),
  setSourceLabel: (label) => set({ sourceLabel: label }),
  setPaused: (paused) => set({ paused }),
  setCalibratingStep: (step) => set({ calibratingStep: step }),
  setToast: (toast) => set({ toast }),

  updateSettings: (partial) =>
    set((s) => {
      const next = { ...s.settings, ...partial };
      saveSessionProject(next);
      return { settings: next };
    }),

  updateMapping: (partial) =>
    set((s) => {
      const next = { ...s.settings, mapping: { ...s.settings.mapping, ...partial } };
      saveSessionProject(next);
      return { settings: next };
    }),

  updateRig: (rig) =>
    set((s) => {
      const next = { ...s.settings, rig };
      saveSessionProject(next);
      return { settings: next };
    }),

  setTheme: (theme) =>
    set((s) => {
      const next = { ...s.settings, theme };
      saveSessionProject(next);
      return { settings: next };
    }),

  setColorMode: (colorMode) =>
    set((s) => {
      const next = { ...s.settings, colorMode };
      saveSessionProject(next);
      return { settings: next };
    }),

  setShaderMode: (shaderMode) =>
    set((s) => {
      const next = { ...s.settings, shaderMode };
      saveSessionProject(next);
      return { settings: next };
    }),

  setRevealId: (revealId) =>
    set((s) => {
      const next = { ...s.settings, revealId };
      saveSessionProject(next);
      return { settings: next };
    }),

  setAudioMetrics: (audio) =>
    set((s) => ({ settings: { ...s.settings, audio } })),

  addCustomTheme: (theme) => {
    const next = [...get().customThemes.filter((t) => t.id !== theme.id), theme];
    saveCustomThemes(next);
    set({ customThemes: next });
    get().setTheme(theme);
  },

  deleteCustomTheme: (id) => {
    const next = get().customThemes.filter((t) => t.id !== id);
    saveCustomThemes(next);
    set({ customThemes: next });
    if (get().settings.theme.id === id) {
      get().setTheme(BUILTIN_THEMES[0]!);
    }
  },

  hydrateCustomThemes: () => {
    set({ customThemes: loadCustomThemes() });
  },

  resetAll: () => {
    const fresh = createDefaultSettings();
    saveSessionProject(fresh);
    set({ settings: fresh });
  }
}));
