"use client";

import React, { useEffect, useRef, useState } from "react";
import type { ASCIITheme, ColorMode, RevealId, ShaderMode } from "@living-ascii/shared-types";
import { BUILTIN_THEMES, CHARACTER_RAMPS, DEFAULT_RIG } from "@living-ascii/ascii-engine";
import { BUILTIN_SAMPLES } from "@/lib/samples";
import { REVEAL_REGISTRY } from "@living-ascii/animation-engine";
import { AudioAnalyzer } from "@living-ascii/audio-engine";
import {
  buildEmbedSnippets,
  detectSupportedVideoMimeType,
  exportGridToPlainText,
  exportGridToSVG,
  exportGridToStandaloneHTML,
  recordCanvasVideo,
  triggerBlobDownload
} from "@living-ascii/export-engine";
import { clearSessionStorageAll } from "@living-ascii/storage";
import { useStudioStore, type StudioTab } from "@/store/studioStore";
import type { StudioStageHandle } from "./StudioStage";

interface StudioHUDProps {
  stageRef: React.MutableRefObject<StudioStageHandle | null>;
  debugTarget: "eye0" | "eye1" | "face";
  onSelectDebugTarget: (t: "eye0" | "eye1" | "face") => void;
}

const TABS: Array<{ id: StudioTab; label: string }> = [
  { id: "media", label: "Media" },
  { id: "render", label: "Render" },
  { id: "animate", label: "Animate" },
  { id: "themes", label: "Themes" },
  { id: "calibrate", label: "Rig" },
  { id: "export", label: "Export" },
  { id: "gift", label: "Gift" },
  { id: "gallery", label: "Gallery" },
  { id: "account", label: "Plans" }
];

export function StudioHUD({ stageRef, debugTarget, onSelectDebugTarget }: StudioHUDProps) {
  const {
    settings,
    hudOpen,
    activeTab,
    rendererKind,
    fps,
    sourceLabel,
    customThemes,
    paused,
    toast,
    toggleHud,
    setActiveTab,
    setPaused,
    setCalibratingStep,
    setToast,
    updateSettings,
    updateMapping,
    updateRig,
    setTheme,
    setColorMode,
    setShaderMode,
    setRevealId,
    setAudioMetrics,
    addCustomTheme,
    deleteCustomTheme
  } = useStudioStore();

  const audioRef = useRef<AudioAnalyzer | null>(null);
  const [audioActive, setAudioActive] = useState(false);
  const [recording, setRecording] = useState(false);
  const [customFg, setCustomFg] = useState("#ff8fab");
  const [customBg, setCustomBg] = useState("#090408");
  const [customAccent, setCustomAccent] = useState("#ffd166");
  const [customName, setCustomName] = useState("My Palette");

  // Gift Studio state
  const [recipient, setRecipient] = useState("My Favorite Person");
  const [sender, setSender] = useState("Yours Always");
  const [dedication, setDedication] = useState(
    "Every little moment with you feels like a beautiful constellation. You make my world brighter."
  );
  const [giftPassword, setGiftPassword] = useState("");
  const [shareUrl, setShareUrl] = useState<string | null>(null);

  // Gallery & Plans state
  const [galleryItems, setGalleryItems] = useState<Array<{ id: string; title: string; author: string; category: string; themeName: string; likes: number; revealId: string }>>([]);
  const [tier, setTier] = useState<"free" | "pro" | "studio">("free");

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      if (audioRef.current && audioActive) {
        setAudioMetrics(audioRef.current.sample());
      }
      raf = requestAnimationFrame(tick);
    };
    if (audioActive) raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [audioActive, setAudioMetrics]);

  useEffect(() => {
    return () => {
      audioRef.current?.dispose();
    };
  }, []);

  useEffect(() => {
    if (activeTab === "gallery") {
      fetch("/api/gallery")
        .then((r) => r.json())
        .then((d) => setGalleryItems(d.items || []))
        .catch(() => {});
    } else if (activeTab === "account") {
      fetch("/api/billing/checkout")
        .then((r) => r.json())
        .then((d) => setTier(d.tier || "free"))
        .catch(() => {});
    }
  }, [activeTab]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => useStudioStore.getState().setToast(null), 3200);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type.startsWith("video/")) {
      stageRef.current?.loadSource({ type: "video", file }, "VIDEO");
    } else if (file.type === "image/gif") {
      stageRef.current?.loadSource({ type: "gif", file }, "GIF");
    } else if (file.type.startsWith("image/")) {
      stageRef.current?.loadSource({ type: "image", file }, "UPLOADED");
    }
  };

  const startWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 720 } },
        audio: false
      });
      await stageRef.current?.loadSource({ type: "webcam", stream }, "LIVE");
      notify("Webcam active!");
    } catch {
      notify("Webcam permission denied or unavailable.");
    }
  };

  const handleAudioFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    audioRef.current?.dispose();
    audioRef.current = new AudioAnalyzer();
    await audioRef.current.attachAudioFile(file);
    setAudioActive(true);
    setShaderMode("audio");
    notify(`Audio-reactive mode active: ${file.name}`);
  };

  const toggleMic = async () => {
    if (audioActive) {
      audioRef.current?.dispose();
      setAudioActive(false);
      setAudioMetrics({ bass: 0, mid: 0, treble: 0, overall: 0, active: false });
      return;
    }
    try {
      audioRef.current = new AudioAnalyzer();
      await audioRef.current.attachMicrophone();
      setAudioActive(true);
      setShaderMode("audio");
      notify("Microphone audio-reactive mode active!");
    } catch {
      notify("Microphone permission denied.");
    }
  };

  const exportPNG = async (scale: number, transparent = false) => {
    const blob = await stageRef.current?.captureFrame(scale, transparent);
    if (blob) {
      triggerBlobDownload(blob, `living-ascii-${scale}x-${Date.now()}.png`);
      notify(`Exported ${scale}x PNG!`);
    }
  };

  const exportSVG = () => {
    const grid = stageRef.current?.getGrid();
    if (!grid) return;
    const svg = exportGridToSVG(grid, settings, false);
    triggerBlobDownload(new Blob([svg], { type: "image/svg+xml" }), `living-ascii-${Date.now()}.svg`);
    notify("Exported lossless SVG!");
  };

  const exportText = (ext: "txt" | "asc") => {
    const grid = stageRef.current?.getGrid();
    if (!grid) return;
    const txt = exportGridToPlainText(grid);
    triggerBlobDownload(new Blob([txt], { type: "text/plain;charset=utf-8" }), `living-ascii.${ext}`);
    notify(`Exported .${ext} ASCII!`);
  };

  const exportHTML = () => {
    const grid = stageRef.current?.getGrid();
    if (!grid) return;
    const html = exportGridToStandaloneHTML(grid, settings, "Living ASCII Portrait", dedication);
    triggerBlobDownload(new Blob([html], { type: "text/html;charset=utf-8" }), `living-ascii-gift.html`);
    notify("Exported self-contained HTML!");
  };

  const exportVideo = async () => {
    const canvas = stageRef.current?.getCanvas();
    if (!canvas) return;
    if (!detectSupportedVideoMimeType()) {
      notify("Video recording not supported in this browser.");
      return;
    }
    setRecording(true);
    notify("Recording 4-second video...");
    try {
      const { blob, mimeType } = await recordCanvasVideo(canvas, 4000, 30);
      const ext = mimeType.includes("mp4") ? "mp4" : "webm";
      triggerBlobDownload(blob, `living-ascii-${Date.now()}.${ext}`);
      notify(`Video saved (.${ext})!`);
    } catch {
      notify("Video recording failed.");
    } finally {
      setRecording(false);
    }
  };

  const createGiftLink = async () => {
    const grid = stageRef.current?.getGrid();
    const snapshotSvg = grid ? exportGridToSVG(grid, settings, false) : undefined;
    const res = await fetch("/api/shares", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        recipientName: recipient,
        senderName: sender,
        dedication,
        revealId: settings.revealId,
        themeId: settings.theme.id,
        password: giftPassword || undefined,
        expiresInDays: 30,
        snapshotSvg
      })
    });
    const data = await res.json();
    if (data.shareUrl) {
      const full = `${window.location.origin}${data.shareUrl}`;
      setShareUrl(full);
      notify("Shareable Gift Link created!");
    }
  };

  const allThemes = [...BUILTIN_THEMES, ...customThemes];
  const rigObj =
    debugTarget === "eye0"
      ? settings.rig.eyes[0]
      : debugTarget === "eye1"
        ? settings.rig.eyes[1]
        : settings.rig.face;

  return (
    <>
      <button
        onClick={toggleHud}
        aria-label="Toggle Studio HUD (H)"
        title="Toggle Studio HUD (H)"
        className="fixed top-4 right-4 z-40 w-10 h-10 rounded-xl border border-white/15 bg-zinc-950/75 backdrop-blur-md text-zinc-100 hover:bg-zinc-900 transition flex items-center justify-center text-lg"
      >
        {hudOpen ? "✕" : "☰"}
      </button>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-zinc-950/90 border border-teal-400/40 text-xs text-zinc-100 backdrop-blur-md shadow-xl">
          {toast}
        </div>
      )}

      {hudOpen && (
        <aside className="fixed z-30 bottom-0 left-0 right-0 md:bottom-auto md:left-auto md:top-16 md:right-4 md:w-[340px] max-h-[75vh] md:max-h-[calc(100vh-88px)] flex flex-col rounded-t-2xl md:rounded-2xl border border-white/15 bg-zinc-950/82 backdrop-blur-xl shadow-2xl text-xs text-zinc-200 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <span className="font-bold tracking-widest text-[11px]">LIVING ASCII STUDIO</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-teal-400/15 text-teal-300 border border-teal-400/30">
                {sourceLabel}
              </span>
            </div>
            <span className="text-[10px] text-zinc-400">
              {rendererKind.toUpperCase()} · {fps} FPS
            </span>
          </div>

          <div className="flex gap-1 px-2 py-2 border-b border-white/10 overflow-x-auto">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`px-2.5 py-1 rounded-lg whitespace-nowrap transition text-[11px] ${
                  activeTab === t.id
                    ? "bg-teal-400/20 text-teal-300 border border-teal-400/40"
                    : "text-zinc-400 hover:text-zinc-100 hover:bg-white/5"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="p-4 overflow-y-auto space-y-4">
            {activeTab === "media" && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => stageRef.current?.loadDemo()}
                    className="py-2 px-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15"
                  >
                    Built-in Demo
                  </button>
                  <label className="py-2 px-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-center cursor-pointer">
                    Upload Media
                    <input type="file" accept="image/*,video/*,.gif" hidden onChange={handleFileUpload} />
                  </label>
                  <button
                    onClick={startWebcam}
                    className="py-2 px-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15"
                  >
                    Live Webcam
                  </button>
                  <button
                    onClick={async () => {
                      await clearSessionStorageAll();
                      await stageRef.current?.loadDemo();
                      notify("Session cleared.");
                    }}
                    className="py-2 px-3 rounded-lg bg-white/5 hover:bg-red-500/20 border border-white/15"
                  >
                    Clear Session
                  </button>
                </div>
                <div className="pt-2 border-t border-white/10 space-y-2">
                  <div className="text-[10px] uppercase tracking-wider text-zinc-400">Default Samples</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {BUILTIN_SAMPLES.map((sample) => (
                      <button
                        key={sample.id}
                        onClick={async () => {
                          const theme = BUILTIN_THEMES.find((t) => t.id === sample.themeId) ?? BUILTIN_THEMES[0]!;
                          updateSettings({
                            rig: structuredClone(sample.rig),
                            revealId: sample.revealId,
                            theme
                          });
                          await stageRef.current?.loadSource(
                            { type: "url", url: sample.url, label: sample.name },
                            sample.name.toUpperCase()
                          );
                          notify(`Loaded sample: ${sample.name}`);
                        }}
                        className="group rounded-lg overflow-hidden border border-white/15 hover:border-teal-400/60 bg-zinc-900 text-left transition"
                      >
                        <img src={sample.url} alt={sample.name} className="w-full h-14 object-cover" />
                        <div className="px-1.5 py-1 text-[9px] truncate text-zinc-300 group-hover:text-teal-300">
                          {sample.name}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="pt-2 border-t border-white/10 space-y-2">
                  <div className="text-[10px] uppercase tracking-wider text-zinc-400">Audio Reactivity</div>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="py-2 px-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-center cursor-pointer">
                      Audio File
                      <input type="file" accept="audio/*" hidden onChange={handleAudioFile} />
                    </label>
                    <button
                      onClick={toggleMic}
                      className={`py-2 px-3 rounded-lg border ${
                        audioActive
                          ? "bg-teal-400/20 border-teal-400/50 text-teal-300"
                          : "bg-white/5 border-white/15"
                      }`}
                    >
                      {audioActive ? "Stop Mic/Audio" : "Live Mic"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "render" && (
              <div className="space-y-3">
                <label className="block space-y-1">
                  <span className="flex justify-between">
                    <span>Detail Size</span>
                    <span>{settings.cellSize}px</span>
                  </span>
                  <input
                    type="range"
                    min={4}
                    max={18}
                    step={1}
                    value={settings.cellSize}
                    onChange={(e) => updateSettings({ cellSize: Number(e.target.value) })}
                    className="w-full accent-teal-400"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-zinc-400 text-[10px] uppercase">Character Ramp</span>
                  <select
                    value={settings.rampId}
                    onChange={(e) => updateSettings({ rampId: e.target.value })}
                    className="w-full p-2 rounded-lg bg-zinc-900 border border-white/15"
                  >
                    {CHARACTER_RAMPS.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                    <option value="custom">Custom Ramp</option>
                  </select>
                </label>
                {settings.rampId === "custom" && (
                  <input
                    type="text"
                    value={settings.customRamp}
                    onChange={(e) => updateSettings({ customRamp: e.target.value })}
                    placeholder="Light to dense chars..."
                    className="w-full p-2 rounded-lg bg-zinc-900 border border-white/15"
                  />
                )}
                {settings.rampId === "phrase" && (
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      value={settings.phraseText}
                      onChange={(e) => updateSettings({ phraseText: e.target.value })}
                      placeholder="Type multiple words or a poem..."
                      className="w-full p-2 rounded-lg bg-zinc-900 border border-teal-400/40"
                    />
                    <div className="flex gap-1.5 flex-wrap">
                      {[
                        ["Romantic", "EVERY MOMENT WITH YOU SHINES LIKE A CONSTELLATION · FOREVER · "],
                        ["Cyberpunk", "NEURAL LINK ACTIVE · GHOST IN THE SHELL · NEON DREAMS · "],
                        ["Poetic", "LIGHT AND SHADOW WEAVE THE SOUL IN SILENT RHYTHM · "]
                      ].map(([label, text]) => (
                        <button
                          key={label}
                          onClick={() => updateSettings({ phraseText: text! })}
                          className="px-2 py-0.5 rounded bg-white/5 border border-white/15 text-[10px] hover:border-teal-400/50"
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {(
                  [
                    ["Contrast", "contrast", 0.6, 2.4, 0.05],
                    ["Gamma", "gamma", 0.4, 1.8, 0.04],
                    ["Sharpening", "sharpening", 0, 2, 0.05],
                    ["Edge Weight", "edgeWeight", 0, 1.5, 0.05]
                  ] as const
                ).map(([label, key, min, max, step]) => (
                  <label key={key} className="block space-y-1">
                    <span className="flex justify-between">
                      <span>{label}</span>
                      <span>{settings.mapping[key].toFixed(2)}</span>
                    </span>
                    <input
                      type="range"
                      min={min}
                      max={max}
                      step={step}
                      value={settings.mapping[key]}
                      onChange={(e) => updateMapping({ [key]: Number(e.target.value) })}
                      className="w-full accent-teal-400"
                    />
                  </label>
                ))}
                <div className="flex items-center justify-between pt-1">
                  <span>Auto Cutout</span>
                  <button
                    onClick={() => updateSettings({ cutoutEnabled: !settings.cutoutEnabled })}
                    className={`px-3 py-1 rounded-lg border ${
                      settings.cutoutEnabled ? "bg-teal-400/20 border-teal-400/40 text-teal-300" : "border-white/15"
                    }`}
                  >
                    {settings.cutoutEnabled ? "ON" : "OFF"}
                  </button>
                </div>
              </div>
            )}

            {activeTab === "animate" && (
              <div className="space-y-3">
                <label className="block space-y-1">
                  <span className="text-zinc-400 text-[10px] uppercase">Reveal Animation (16)</span>
                  <select
                    value={settings.revealId}
                    onChange={(e) => {
                      setRevealId(e.target.value as RevealId);
                      stageRef.current?.restartReveal();
                    }}
                    className="w-full p-2 rounded-lg bg-zinc-900 border border-white/15"
                  >
                    {REVEAL_REGISTRY.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} ({r.category})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="text-zinc-400 text-[10px] uppercase">Shader Mode</span>
                  <select
                    value={settings.shaderMode}
                    onChange={(e) => setShaderMode(e.target.value as ShaderMode)}
                    className="w-full p-2 rounded-lg bg-zinc-900 border border-white/15"
                  >
                    <option value="living">Living Portrait</option>
                    <option value="matrix">Matrix Rain</option>
                    <option value="glitch">Cyber Glitch</option>
                    <option value="wave">Wave Pulse</option>
                    <option value="audio">Audio-Reactive</option>
                  </select>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => stageRef.current?.restartReveal()}
                    className="py-2 rounded-lg bg-teal-400/20 border border-teal-400/40 text-teal-300"
                  >
                    Replay (R)
                  </button>
                  <button
                    onClick={() => setPaused(!paused)}
                    className="py-2 rounded-lg bg-white/5 border border-white/15"
                  >
                    {paused ? "Resume (Space)" : "Pause (Space)"}
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  {(
                    [
                      ["Blinking", "blinkEnabled"],
                      ["Eye Track", "eyeTrackingEnabled"],
                      ["Breathing", "breathingEnabled"],
                      ["Hair Wind", "windEnabled"],
                      ["Spotlight", "spotlightEnabled"],
                      ["Repulsion", "repulsionEnabled"],
                      ["Loop Reveal", "revealLoop"],
                      ["No Flash", "reduceFlashing"]
                    ] as const
                  ).map(([label, key]) => (
                    <button
                      key={key}
                      onClick={() => updateSettings({ [key]: !settings[key] })}
                      className={`py-1.5 px-2 rounded-lg border text-[11px] ${
                        settings[key]
                          ? "bg-teal-400/15 border-teal-400/40 text-teal-300"
                          : "bg-white/5 border-white/10 text-zinc-400"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "themes" && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  {allThemes.map((th) => (
                    <div key={th.id} className="relative flex">
                      <button
                        onClick={() => setTheme(th)}
                        className={`w-full py-2 px-2.5 rounded-lg border text-left truncate ${
                          settings.theme.id === th.id
                            ? "border-teal-400 bg-teal-400/15 text-teal-300"
                            : "border-white/15 bg-white/5"
                        }`}
                      >
                        {th.name}
                      </button>
                      {th.isCustom && (
                        <button
                          onClick={() => deleteCustomTheme(th.id)}
                          className="ml-1 px-2 rounded-lg bg-red-500/20 text-red-300"
                          title="Delete theme"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <label className="block space-y-1">
                  <span className="text-zinc-400 text-[10px] uppercase">Color Mode</span>
                  <select
                    value={settings.colorMode}
                    onChange={(e) => setColorMode(e.target.value as ColorMode)}
                    className="w-full p-2 rounded-lg bg-zinc-900 border border-white/15"
                  >
                    <option value="original">Original Color</option>
                    <option value="grayscale">Grayscale</option>
                    <option value="monochrome">Monochrome Theme</option>
                    <option value="edge-only">Edge-Only Glow</option>
                  </select>
                </label>
                <div className="pt-2 border-t border-white/10 space-y-2">
                  <div className="text-[10px] uppercase tracking-wider text-zinc-400">Custom Palette Builder</div>
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    className="w-full p-1.5 rounded-lg bg-zinc-900 border border-white/15"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <label className="text-[10px] space-y-1">
                      <span>FG</span>
                      <input type="color" value={customFg} onChange={(e) => setCustomFg(e.target.value)} className="w-full h-7 rounded bg-transparent" />
                    </label>
                    <label className="text-[10px] space-y-1">
                      <span>BG</span>
                      <input type="color" value={customBg} onChange={(e) => setCustomBg(e.target.value)} className="w-full h-7 rounded bg-transparent" />
                    </label>
                    <label className="text-[10px] space-y-1">
                      <span>Accent</span>
                      <input type="color" value={customAccent} onChange={(e) => setCustomAccent(e.target.value)} className="w-full h-7 rounded bg-transparent" />
                    </label>
                  </div>
                  <button
                    onClick={() => {
                      const theme: ASCIITheme = {
                        id: `custom-${Date.now().toString(36)}`,
                        name: customName || "Custom",
                        foreground: customFg,
                        background: customBg,
                        accent: customAccent,
                        glow: customAccent,
                        particleColor: customFg,
                        shadowColor: customBg,
                        isCustom: true
                      };
                      addCustomTheme(theme);
                      notify("Custom theme saved!");
                    }}
                    className="w-full py-2 rounded-lg bg-teal-400/20 border border-teal-400/40 text-teal-300"
                  >
                    Save Custom Theme
                  </button>
                </div>
              </div>
            )}

            {activeTab === "calibrate" && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      updateSettings({ debugOverlay: true });
                      setCalibratingStep(0);
                      setToast("Calibration (1/3): Click the LEFT eye center.");
                    }}
                    className="py-2 rounded-lg bg-teal-400/20 border border-teal-400/40 text-teal-300"
                  >
                    3-Click Calibrate
                  </button>
                  <button
                    onClick={() => updateSettings({ debugOverlay: !settings.debugOverlay })}
                    className={`py-2 rounded-lg border ${
                      settings.debugOverlay ? "bg-teal-400/20 border-teal-400/40 text-teal-300" : "border-white/15 bg-white/5"
                    }`}
                  >
                    Debug Handles
                  </button>
                </div>
                <select
                  value={debugTarget}
                  onChange={(e) => onSelectDebugTarget(e.target.value as "eye0" | "eye1" | "face")}
                  className="w-full p-2 rounded-lg bg-zinc-900 border border-white/15"
                >
                  <option value="eye0">Left Eye</option>
                  <option value="eye1">Right Eye</option>
                  <option value="face">Face Oval</option>
                </select>
                <label className="block space-y-1">
                  <span className="flex justify-between">
                    <span>Width</span>
                    <span>{rigObj.w.toFixed(3)}</span>
                  </span>
                  <input
                    type="range"
                    min={0.015}
                    max={0.45}
                    step={0.002}
                    value={rigObj.w}
                    onChange={(e) => {
                      const rig = structuredClone(settings.rig);
                      const target = debugTarget === "eye0" ? rig.eyes[0] : debugTarget === "eye1" ? rig.eyes[1] : rig.face;
                      target.w = Number(e.target.value);
                      rig.source = "debug-edit";
                      updateRig(rig);
                    }}
                    className="w-full accent-teal-400"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="flex justify-between">
                    <span>Height</span>
                    <span>{rigObj.h.toFixed(3)}</span>
                  </span>
                  <input
                    type="range"
                    min={0.01}
                    max={0.45}
                    step={0.002}
                    value={rigObj.h}
                    onChange={(e) => {
                      const rig = structuredClone(settings.rig);
                      const target = debugTarget === "eye0" ? rig.eyes[0] : debugTarget === "eye1" ? rig.eyes[1] : rig.face;
                      target.h = Number(e.target.value);
                      rig.source = "debug-edit";
                      updateRig(rig);
                    }}
                    className="w-full accent-teal-400"
                  />
                </label>
                <button
                  onClick={() => updateRig(structuredClone(DEFAULT_RIG))}
                  className="w-full py-2 rounded-lg bg-white/5 border border-white/15"
                >
                  Reset Rig to Default
                </button>
              </div>
            )}

            {activeTab === "export" && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => exportPNG(1)} className="py-2 rounded-lg bg-white/5 border border-white/15 hover:bg-white/10">PNG 1x</button>
                  <button onClick={() => exportPNG(2)} className="py-2 rounded-lg bg-white/5 border border-white/15 hover:bg-white/10">PNG 2x</button>
                  <button onClick={() => exportPNG(4, true)} className="py-2 rounded-lg bg-white/5 border border-white/15 hover:bg-white/10">PNG 4x Alpha</button>
                  <button onClick={exportSVG} className="py-2 rounded-lg bg-white/5 border border-white/15 hover:bg-white/10">Vector SVG</button>
                  <button onClick={() => exportText("txt")} className="py-2 rounded-lg bg-white/5 border border-white/15 hover:bg-white/10">Plain .TXT</button>
                  <button onClick={() => exportText("asc")} className="py-2 rounded-lg bg-white/5 border border-white/15 hover:bg-white/10">ASCII .ASC</button>
                  <button onClick={exportHTML} className="py-2 rounded-lg bg-white/5 border border-white/15 hover:bg-white/10">Offline HTML</button>
                  <button
                    onClick={exportVideo}
                    disabled={recording}
                    className="py-2 rounded-lg bg-teal-400/20 border border-teal-400/40 text-teal-300 disabled:opacity-50"
                  >
                    {recording ? "Recording..." : "Record 4s Video"}
                  </button>
                </div>
                <div className="pt-2 border-t border-white/10 space-y-1">
                  <div className="text-[10px] uppercase text-zinc-400">Embed Widget (iframe)</div>
                  <textarea
                    readOnly
                    rows={3}
                    value={typeof window !== "undefined" ? buildEmbedSnippets(window.location.origin).iframe : ""}
                    className="w-full p-2 rounded-lg bg-zinc-900 border border-white/15 text-[10px]"
                  />
                </div>
              </div>
            )}

            {activeTab === "gift" && (
              <div className="space-y-2.5">
                <input
                  type="text"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  placeholder="Recipient name"
                  className="w-full p-2 rounded-lg bg-zinc-900 border border-white/15"
                />
                <input
                  type="text"
                  value={sender}
                  onChange={(e) => setSender(e.target.value)}
                  placeholder="Sender name"
                  className="w-full p-2 rounded-lg bg-zinc-900 border border-white/15"
                />
                <textarea
                  rows={3}
                  value={dedication}
                  onChange={(e) => setDedication(e.target.value)}
                  placeholder="Dedication message..."
                  className="w-full p-2 rounded-lg bg-zinc-900 border border-white/15"
                />
                <input
                  type="password"
                  value={giftPassword}
                  onChange={(e) => setGiftPassword(e.target.value)}
                  placeholder="Optional password protection"
                  className="w-full p-2 rounded-lg bg-zinc-900 border border-white/15"
                />
                <button
                  onClick={createGiftLink}
                  className="w-full py-2 rounded-lg bg-pink-500/25 border border-pink-400/50 text-pink-200 hover:bg-pink-500/35"
                >
                  Generate Shareable Gift Link
                </button>
                {shareUrl && (
                  <div className="p-2 rounded-lg bg-zinc-900 border border-teal-400/30 space-y-1">
                    <div className="text-[10px] text-teal-300">Share Link Ready:</div>
                    <a href={shareUrl} target="_blank" rel="noreferrer" className="block break-all underline text-zinc-100">
                      {shareUrl}
                    </a>
                  </div>
                )}
              </div>
            )}

            {activeTab === "gallery" && (
              <div className="space-y-2">
                {galleryItems.map((item) => (
                  <div key={item.id} className="p-2.5 rounded-lg bg-white/5 border border-white/10 flex justify-between items-center">
                    <div>
                      <div className="font-semibold text-zinc-100">{item.title}</div>
                      <div className="text-[10px] text-zinc-400">
                        by {item.author} · {item.themeName}
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setRevealId(item.revealId as RevealId);
                        stageRef.current?.restartReveal();
                      }}
                      className="px-2.5 py-1 rounded-lg bg-teal-400/15 border border-teal-400/40 text-teal-300 text-[10px]"
                    >
                      Try
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "account" && (
              <div className="space-y-2.5">
                <div className="text-[11px] text-zinc-300">
                  Current Plan: <strong className="uppercase text-teal-300">{tier}</strong>
                </div>
                {(
                  [
                    ["free", "Free — Local Studio", "₹0 · Full local ASCII + PNG/TXT"],
                    ["pro", "Pro — Creator Studio", "₹299/mo · 4K Video, SVG, Gift Links"],
                    ["studio", "Studio — Commercial", "₹799/mo · Commercial + Custom Embeds"]
                  ] as const
                ).map(([id, name, desc]) => (
                  <button
                    key={id}
                    onClick={async () => {
                      const res = await fetch("/api/billing/checkout", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ tier: id })
                      });
                      const data = await res.json();
                      if (data.tier) {
                        setTier(data.tier);
                        notify(`Switched plan to ${data.tier.toUpperCase()}`);
                      }
                    }}
                    className={`w-full p-2.5 rounded-lg border text-left ${
                      tier === id ? "border-teal-400 bg-teal-400/15" : "border-white/15 bg-white/5"
                    }`}
                  >
                    <div className="font-semibold">{name}</div>
                    <div className="text-[10px] text-zinc-400">{desc}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>
      )}
    </>
  );
}
