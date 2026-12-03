"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { ASCIITheme, ColorMode, RevealId, ShaderMode } from "@living-ascii/shared-types";
import { BUILTIN_THEMES, CHARACTER_RAMPS, DEFAULT_RIG } from "@living-ascii/ascii-engine";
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
import { BUILTIN_SAMPLES } from "@/lib/samples";
import { useAuthStore } from "@/store/authStore";
import { useStudioStore, type StudioTab } from "@/store/studioStore";
import { StudioStage, type StudioStageHandle } from "./StudioStage";
import { GlyphoraLogo } from "./GlyphoraLogo";

interface WorkspaceStudioProps {
  stageRef: React.MutableRefObject<StudioStageHandle | null>;
  debugTarget: "eye0" | "eye1" | "face";
  onSelectDebugTarget: (t: "eye0" | "eye1" | "face") => void;
}

const INSPECTOR_TABS: Array<{ id: StudioTab; label: string }> = [
  { id: "render", label: "Render" },
  { id: "animate", label: "Motion" },
  { id: "calibrate", label: "Rig" },
  { id: "themes", label: "Color" },
  { id: "export", label: "Export" },
  { id: "gift", label: "Gift" },
  { id: "gallery", label: "Gallery" },
  { id: "account", label: "Plan" }
];

const FULLSCREEN_KEY = "session:pure-fullscreen";

export function WorkspaceStudio({
  stageRef,
  debugTarget,
  onSelectDebugTarget
}: WorkspaceStudioProps) {
  const {
    settings,
    activeTab,
    rendererKind,
    fps,
    sourceLabel,
    customThemes,
    paused,
    toast,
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

  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [pureFullscreen, setPureFullscreen] = useState(false);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [boxDragOver, setBoxDragOver] = useState(false);
  const workspaceRef = useRef<HTMLDivElement | null>(null);
  const hadBrowserFsRef = useRef(false);
  const unloadingRef = useRef(false);

  const audioRef = useRef<AudioAnalyzer | null>(null);
  const [audioActive, setAudioActive] = useState(false);
  const [recording, setRecording] = useState(false);

  const [customFg, setCustomFg] = useState("#e4e4e7");
  const [customBg, setCustomBg] = useState("#060709");
  const [customAccent, setCustomAccent] = useState("#2dd4bf");
  const [customName, setCustomName] = useState("Custom Palette");

  const [recipient, setRecipient] = useState("");
  const [sender, setSender] = useState("");
  const [dedication, setDedication] = useState("");
  const [giftPassword, setGiftPassword] = useState("");
  const [shareUrl, setShareUrl] = useState<string | null>(null);

  const [galleryItems, setGalleryItems] = useState<
    Array<{ id: string; title: string; author: string; category: string; themeName: string; likes: number; revealId: string }>
  >([]);
  const [tier, setTier] = useState<"free" | "pro" | "studio">("free");
  const { user: authUser, initialized: authInitialized, fetchMe } = useAuthStore();

  useEffect(() => {
    if (!authInitialized) {
      fetchMe();
    }
  }, [authInitialized, fetchMe]);

  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setLeftOpen(false);
      setRightOpen(false);
    }
    try {
      if (sessionStorage.getItem(FULLSCREEN_KEY) === "1") {
        setPureFullscreen(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleLeftPanel = () => {
    setLeftOpen((v) => {
      const next = !v;
      if (next && typeof window !== "undefined" && window.innerWidth < 768) {
        setRightOpen(false);
      }
      return next;
    });
  };

  const toggleRightPanel = () => {
    setRightOpen((v) => {
      const next = !v;
      if (next && typeof window !== "undefined" && window.innerWidth < 768) {
        setLeftOpen(false);
      }
      return next;
    });
  };

  const enterBrowserFullscreen = async () => {
    try {
      const el = workspaceRef.current || document.documentElement;
      if (!document.fullscreenElement && el.requestFullscreen) {
        await el.requestFullscreen();
        hadBrowserFsRef.current = true;
      }
    } catch {
      // Layout remains full-viewport if browser requires gesture
    }
  };

  const togglePureFullscreen = async () => {
    if (!pureFullscreen) {
      setPureFullscreen(true);
      try {
        sessionStorage.setItem(FULLSCREEN_KEY, "1");
      } catch {}
      await enterBrowserFullscreen();
    } else {
      setPureFullscreen(false);
      hadBrowserFsRef.current = false;
      try {
        sessionStorage.removeItem(FULLSCREEN_KEY);
      } catch {}
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
        }
      } catch {}
    }
  };

  useEffect(() => {
    const onBeforeUnload = () => {
      unloadingRef.current = true;
    };
    const onFsChange = () => {
      if (unloadingRef.current) return;
      if (document.fullscreenElement) {
        hadBrowserFsRef.current = true;
      } else if (hadBrowserFsRef.current) {
        hadBrowserFsRef.current = false;
        setPureFullscreen(false);
        try {
          sessionStorage.removeItem(FULLSCREEN_KEY);
        } catch {}
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (e.key.toLowerCase() === "f") {
        e.preventDefault();
        togglePureFullscreen();
      } else if (e.key === "Escape" && pureFullscreen) {
        setPureFullscreen(false);
        hadBrowserFsRef.current = false;
        try {
          sessionStorage.removeItem(FULLSCREEN_KEY);
        } catch {}
      }
    };
    const onFirstGesture = () => {
      if (pureFullscreen && !document.fullscreenElement) {
        enterBrowserFullscreen();
      }
    };

    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("fullscreenchange", onFsChange);
    window.addEventListener("keydown", onKey);
    if (pureFullscreen) {
      window.addEventListener("pointerdown", onFirstGesture, { once: true });
    }
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("fullscreenchange", onFsChange);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onFirstGesture);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pureFullscreen]);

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

  useEffect(() => () => audioRef.current?.dispose(), []);

  useEffect(() => {
    if (activeTab === "gallery") {
      fetch("/api/gallery")
        .then((r) => r.json())
        .then((d) => setGalleryItems(d.items || []))
        .catch(() => {});
    } else if (activeTab === "account") {
      if (authUser) {
        fetch("/api/billing/checkout", { credentials: "include" })
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            if (d?.tier) setTier(d.tier);
          })
          .catch(() => {});
      } else {
        setTier("free");
      }
    }
  }, [activeTab, authUser]);

  useEffect(() => {
    if (activeTab === "media") setActiveTab("render");
  }, [activeTab, setActiveTab]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => useStudioStore.getState().setToast(null), 3000);
  };

  const processDroppedFile = (file: File | undefined) => {
    if (!file) return;
    if (file.type.startsWith("video/")) {
      stageRef.current?.loadSource({ type: "video", file }, "VIDEO");
      notify(`Loaded video: ${file.name}`);
    } else if (file.type === "image/gif") {
      stageRef.current?.loadSource({ type: "gif", file }, "GIF");
      notify(`Loaded GIF: ${file.name}`);
    } else if (file.type.startsWith("image/")) {
      stageRef.current?.loadSource({ type: "image", file }, "UPLOADED");
      notify(`Loaded image: ${file.name}`);
    } else {
      notify("Unsupported file. Drop an image, GIF, or video.");
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    processDroppedFile(e.target.files?.[0]);
  };

  const startWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 720 } },
        audio: false
      });
      await stageRef.current?.loadSource({ type: "webcam", stream }, "LIVE");
      notify("Camera connected");
    } catch {
      notify("Camera permission denied or unavailable");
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
    notify(`Audio attached: ${file.name}`);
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
      notify("Microphone active");
    } catch {
      notify("Microphone permission denied");
    }
  };

  const exportPNG = async (scale: number, transparent = false) => {
    const blob = await stageRef.current?.captureFrame(scale, transparent);
    if (blob) {
      triggerBlobDownload(blob, `living-ascii-${scale}x-${Date.now()}.png`);
      notify(`Saved ${scale}x PNG`);
    }
  };

  const exportSVG = () => {
    const grid = stageRef.current?.getGrid();
    if (!grid) return;
    const svg = exportGridToSVG(grid, settings, false);
    triggerBlobDownload(new Blob([svg], { type: "image/svg+xml" }), `living-ascii-${Date.now()}.svg`);
    notify("Saved SVG");
  };

  const exportText = (ext: "txt" | "asc") => {
    const grid = stageRef.current?.getGrid();
    if (!grid) return;
    const txt = exportGridToPlainText(grid);
    triggerBlobDownload(new Blob([txt], { type: "text/plain;charset=utf-8" }), `living-ascii.${ext}`);
    notify(`Saved .${ext}`);
  };

  const exportHTML = () => {
    const grid = stageRef.current?.getGrid();
    if (!grid) return;
    const html = exportGridToStandaloneHTML(grid, settings, "Living ASCII Portrait", dedication);
    triggerBlobDownload(new Blob([html], { type: "text/html;charset=utf-8" }), `living-ascii.html`);
    notify("Saved standalone HTML");
  };

  const exportVideo = async () => {
    const canvas = stageRef.current?.getCanvas();
    if (!canvas) return;
    if (!detectSupportedVideoMimeType()) {
      notify("Video recording is not supported in this browser");
      return;
    }
    setRecording(true);
    notify("Recording 4s clip...");
    try {
      const { blob, mimeType } = await recordCanvasVideo(canvas, 4000, 30);
      const ext = mimeType.includes("mp4") ? "mp4" : "webm";
      triggerBlobDownload(blob, `living-ascii-${Date.now()}.${ext}`);
      notify(`Saved .${ext} video`);
    } catch {
      notify("Video recording failed");
    } finally {
      setRecording(false);
    }
  };

  const createGiftLink = async () => {
    if (!dedication.trim()) {
      notify("Write a note before generating a link");
      return;
    }
    const grid = stageRef.current?.getGrid();
    const snapshotSvg = grid ? exportGridToSVG(grid, settings, false) : undefined;
    const res = await fetch("/api/shares", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        recipientName: recipient || "Friend",
        senderName: sender || "Someone",
        dedication,
        revealId: settings.revealId,
        themeId: settings.theme.id,
        password: giftPassword || undefined,
        expiresInDays: 30,
        snapshotSvg
      })
    });
    if (res.status === 401) {
      notify("Please sign in to create a cloud gift link");
      return;
    }
    const data = await res.json();
    if (data.shareUrl) {
      setShareUrl(`${window.location.origin}${data.shareUrl}`);
      notify("Gift link ready");
    } else if (data.error) {
      notify(data.error);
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
    <div
      ref={workspaceRef}
      onDragOver={(e) => {
        e.preventDefault();
        if (e.dataTransfer?.types.includes("Files")) setIsDraggingFile(true);
      }}
      onDragLeave={(e) => {
        if (e.relatedTarget === null) setIsDraggingFile(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setIsDraggingFile(false);
        setBoxDragOver(false);
        processDroppedFile(e.dataTransfer?.files?.[0]);
      }}
      className="h-screen w-screen flex flex-col bg-[#060709] text-zinc-100 overflow-hidden select-none relative"
    >
      {isDraggingFile && (
        <div className="fixed inset-0 z-50 bg-[#060709]/80 backdrop-blur-sm flex items-center justify-center pointer-events-none">
          <div className="px-10 py-8 rounded-2xl border-2 border-dashed border-teal-400 bg-zinc-950/90 text-center space-y-1.5">
            <div className="font-mono-studio text-sm font-semibold text-teal-300">
              Drop image, GIF, or video
            </div>
            <div className="text-xs text-zinc-400">Processed locally in your browser</div>
          </div>
        </div>
      )}
      {/* Top Toolbar */}
      {!pureFullscreen && (
        <header className="h-12 shrink-0 border-b border-zinc-800/90 bg-[#08090c] px-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Link
              href="/"
              className="px-2.5 py-1 rounded-md border border-zinc-800 bg-zinc-900/70 hover:bg-zinc-900 text-xs flex items-center gap-2 transition-colors"
              title="Back to Glyphora Home"
            >
              <span className="text-zinc-400">←</span>
              <GlyphoraLogo size={16} showWordmark={false} />
              <span className="hidden sm:inline font-mono-studio font-semibold tracking-[0.12em]">GLYPHORA</span>
            </Link>
            <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[10px] font-mono-studio text-zinc-300">
              {sourceLabel}
            </span>
            <button
              onClick={toggleLeftPanel}
              className={`hidden md:inline-flex px-2.5 py-1 rounded-md border text-[11px] transition-colors ${
                leftOpen
                  ? "border-teal-400/50 bg-teal-400/10 text-teal-300"
                  : "border-zinc-800 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Assets
            </button>
          </div>

          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={() => setPaused(!paused)}
              className="px-3 py-1 rounded-md border border-zinc-800 bg-zinc-900/80 hover:bg-zinc-900 text-[11px]"
            >
              {paused ? "Play" : "Pause"}
            </button>
            <button
              onClick={() => stageRef.current?.restartReveal()}
              className="px-3 py-1 rounded-md border border-zinc-700 bg-zinc-900 hover:border-zinc-500 text-[11px] text-zinc-100"
            >
              Replay
            </button>
            <select
              value={settings.revealId}
              onChange={(e) => {
                setRevealId(e.target.value as RevealId);
                stageRef.current?.restartReveal();
              }}
              className="px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-200 outline-none"
            >
              {REVEAL_REGISTRY.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
            <select
              value={settings.shaderMode}
              onChange={(e) => setShaderMode(e.target.value as ShaderMode)}
              className="px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-200 outline-none"
            >
              <option value="living">Living Portrait</option>
              <option value="matrix">Matrix Rain</option>
              <option value="glitch">Cyber Glitch</option>
              <option value="wave">Wave Pulse</option>
              <option value="audio">Audio-Reactive</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden lg:inline font-mono-studio text-[10px] text-zinc-500 px-1.5 tabular-nums">
              {rendererKind.toUpperCase()} · {fps} FPS
            </span>
            <button
              onClick={() => updateSettings({ debugOverlay: !settings.debugOverlay })}
              className={`hidden sm:inline-flex px-2.5 py-1 rounded-md border text-[11px] transition-colors ${
                settings.debugOverlay
                  ? "border-teal-400/50 bg-teal-400/10 text-teal-300"
                  : "border-zinc-800 bg-zinc-900/70 text-zinc-300 hover:border-zinc-700"
              }`}
            >
              Rig Overlay
            </button>
            <button
              onClick={togglePureFullscreen}
              className="px-2.5 py-1 rounded-md border border-zinc-800 bg-zinc-900/70 hover:border-zinc-700 text-[11px] text-zinc-200 transition-colors"
              title="Full Screen (F)"
            >
              Full Screen
            </button>
            <button
              onClick={() => exportPNG(2)}
              className="px-2.5 sm:px-3 py-1 rounded-md bg-zinc-100 text-zinc-950 font-semibold text-[11px] hover:bg-white transition-colors"
            >
              Export
            </button>
            <button
              onClick={toggleRightPanel}
              className={`hidden md:inline-flex px-2.5 py-1 rounded-md border text-[11px] transition-colors ${
                rightOpen
                  ? "border-teal-400/50 bg-teal-400/10 text-teal-300"
                  : "border-zinc-800 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Inspector
            </button>
          </div>
        </header>
      )}

      {/* Main 3-Pane Workspace */}
      <div className="flex-1 flex min-h-0 relative">
        {/* Mobile Backdrop when a sheet is open */}
        {!pureFullscreen && (leftOpen || rightOpen) && (
          <div
            onClick={() => {
              setLeftOpen(false);
              setRightOpen(false);
            }}
            className="md:hidden fixed inset-0 z-30 bg-black/60 backdrop-blur-[2px]"
          />
        )}

        {/* Left Assets Dock (Bottom sheet on mobile, left sidebar on md+) */}
        {!pureFullscreen && leftOpen && (
          <aside className="fixed md:static inset-x-0 bottom-14 md:bottom-auto z-40 md:z-auto w-full md:w-64 max-h-[68vh] md:max-h-none rounded-t-2xl md:rounded-none shrink-0 border-t md:border-t-0 md:border-r border-zinc-800/90 bg-[#08090c] overflow-y-auto p-3.5 space-y-5 text-xs shadow-2xl md:shadow-none">
            <div className="space-y-2">
              <div className="text-[10px] font-mono-studio uppercase tracking-wider text-zinc-500">
                Source
              </div>
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setBoxDragOver(true);
                }}
                onDragLeave={() => setBoxDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setBoxDragOver(false);
                  setIsDraggingFile(false);
                  processDroppedFile(e.dataTransfer?.files?.[0]);
                }}
                className={`block p-3 rounded-lg border border-dashed text-center cursor-pointer transition-colors ${
                  boxDragOver
                    ? "border-teal-400 bg-teal-400/10 text-teal-300"
                    : "border-zinc-700 bg-zinc-900/50 hover:border-zinc-500 text-zinc-300"
                }`}
              >
                <div className="font-medium text-[11px]">Drop photo or click to upload</div>
                <div className="text-[10px] text-zinc-500 mt-0.5">PNG, JPG, GIF, MP4, WebM</div>
                <input type="file" accept="image/*,video/*,.gif" hidden onChange={handleFileUpload} />
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={startWebcam}
                  className="py-1.5 px-2 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-700"
                >
                  Camera
                </button>
                <label className="py-1.5 px-2 rounded-md bg-zinc-900 border border-zinc-800 text-center cursor-pointer hover:border-zinc-700 text-[11px]">
                  Audio File
                  <input type="file" accept="audio/*" hidden onChange={handleAudioFile} />
                </label>
                <button
                  onClick={toggleMic}
                  className={`col-span-2 py-1.5 px-2 rounded-md border text-[11px] ${
                    audioActive
                      ? "bg-teal-400/10 border-teal-400/50 text-teal-300"
                      : "bg-zinc-900 border-zinc-800 hover:border-zinc-700"
                  }`}
                >
                  {audioActive ? "Stop Microphone" : "Live Microphone"}
                </button>
              </div>
              <button
                onClick={async () => {
                  await clearSessionStorageAll();
                  await stageRef.current?.loadDemo();
                  notify("Session cleared");
                }}
                className="w-full py-1.5 rounded-md bg-zinc-900/60 hover:bg-zinc-900 border border-zinc-800/80 text-[11px] text-zinc-400"
              >
                Reset Session
              </button>
            </div>

            <div className="pt-4 border-t border-zinc-800/80 space-y-2">
              <div className="text-[10px] font-mono-studio uppercase tracking-wider text-zinc-500">
                Samples
              </div>
              <div className="space-y-1.5">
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
                      notify(`Loaded ${sample.name}`);
                    }}
                    className="w-full flex items-center gap-2.5 p-1.5 rounded-md border border-zinc-800/80 bg-zinc-900/50 hover:border-zinc-600 transition-colors text-left"
                  >
                    <img src={sample.url} alt={sample.name} className="w-9 h-9 rounded object-cover shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[11px] font-medium text-zinc-200 truncate">{sample.name}</div>
                      <div className="text-[10px] text-zinc-500 truncate">{sample.subtitle}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-800/80 space-y-2">
              <div className="text-[10px] font-mono-studio uppercase tracking-wider text-zinc-500">
                Theme
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {allThemes.map((th) => (
                  <button
                    key={th.id}
                    onClick={() => setTheme(th)}
                    className={`py-1.5 px-2 rounded-md border text-left truncate text-[10px] flex items-center gap-1.5 ${
                      settings.theme.id === th.id
                        ? "border-teal-400/60 bg-teal-400/10 text-teal-300"
                        : "border-zinc-800 bg-zinc-900/60 text-zinc-300 hover:border-zinc-700"
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-sm shrink-0 border border-zinc-700"
                      style={{ background: th.foreground }}
                    />
                    <span className="truncate">{th.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-800/80 space-y-2">
              <div className="text-[10px] font-mono-studio uppercase tracking-wider text-zinc-500">
                Behavior
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ["Blinking", "blinkEnabled"],
                    ["Eye Track", "eyeTrackingEnabled"],
                    ["Breathing", "breathingEnabled"],
                    ["Hair Wind", "windEnabled"],
                    ["Spotlight", "spotlightEnabled"],
                    ["Repulsion", "repulsionEnabled"],
                    ["Loop", "revealLoop"],
                    ["No Flash", "reduceFlashing"]
                  ] as const
                ).map(([label, key]) => (
                  <button
                    key={key}
                    onClick={() => updateSettings({ [key]: !settings[key] })}
                    className={`py-1.5 px-2 rounded-md border text-[10px] transition-colors ${
                      settings[key]
                        ? "bg-teal-400/10 border-teal-400/50 text-teal-300"
                        : "bg-zinc-900/60 border-zinc-800 text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        )}

        {/* Center Canvas Viewport */}
        <section className="flex-1 relative min-w-0 bg-[#050608]">
          <StudioStage
            stageRef={stageRef}
            debugTarget={debugTarget}
            onSelectDebugTarget={onSelectDebugTarget}
          />
          {toast && (
            <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-50 px-3.5 py-1.5 rounded-md bg-zinc-950/90 border border-zinc-700 text-xs text-zinc-200 backdrop-blur-md">
              {toast}
            </div>
          )}
          <div className="hidden md:block pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-md bg-zinc-950/75 border border-zinc-800/80 font-mono-studio text-[10px] text-zinc-500 whitespace-nowrap">
            Space pause · R replay · F full screen · Click for ripple
          </div>
          {pureFullscreen && (
            <div className="fixed top-4 right-4 z-50 flex items-center gap-1.5 p-1.5 rounded-lg border border-zinc-800 bg-zinc-950/75 backdrop-blur-md opacity-45 hover:opacity-100 transition-opacity">
              <select
                value={settings.revealId}
                onChange={(e) => {
                  setRevealId(e.target.value as RevealId);
                  stageRef.current?.restartReveal();
                }}
                aria-label="Reveal Animation"
                className="px-2 py-1 rounded bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-200 outline-none"
              >
                {REVEAL_REGISTRY.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
              <button
                onClick={() => stageRef.current?.restartReveal()}
                className="px-2.5 py-1 rounded border border-teal-400/50 bg-teal-400/10 text-teal-300 hover:bg-teal-400/20 text-[11px]"
                title="Replay Reveal (R)"
              >
                Replay (R)
              </button>
              <button
                onClick={togglePureFullscreen}
                className="px-2.5 py-1 rounded border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-[11px] text-zinc-200"
                title="Exit Full Screen (Esc or F)"
              >
                Exit
              </button>
            </div>
          )}
        </section>

        {/* Right Inspector Dock (Bottom sheet on mobile, right sidebar on md+) */}
        {!pureFullscreen && rightOpen && (
          <aside className="fixed md:static inset-x-0 bottom-14 md:bottom-auto z-40 md:z-auto w-full md:w-80 max-h-[68vh] md:max-h-none rounded-t-2xl md:rounded-none shrink-0 border-t md:border-t-0 md:border-l border-zinc-800/90 bg-[#08090c] flex flex-col text-xs shadow-2xl md:shadow-none">
            <div className="flex gap-1 p-2 border-b border-zinc-800/90 overflow-x-auto">
              {INSPECTOR_TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`px-2.5 py-1 rounded-md whitespace-nowrap text-[11px] transition-colors ${
                    activeTab === t.id
                      ? "bg-zinc-800 text-zinc-100 font-medium"
                      : "text-zinc-500 hover:text-zinc-200"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {activeTab === "render" && (
                <div className="space-y-3.5">
                  <label className="block space-y-1">
                    <span className="flex justify-between text-zinc-300">
                      <span>Cell Size</span>
                      <span className="font-mono-studio tabular-nums text-zinc-400">{settings.cellSize}px</span>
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
                    <span className="text-zinc-500 text-[10px] font-mono-studio uppercase">Character Set</span>
                    <select
                      value={settings.rampId}
                      onChange={(e) => updateSettings({ rampId: e.target.value })}
                      className="w-full p-2 rounded-md bg-zinc-900 border border-zinc-800 outline-none"
                    >
                      {CHARACTER_RAMPS.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                      <option value="custom">Custom Characters</option>
                    </select>
                  </label>

                  {settings.rampId === "custom" && (
                    <input
                      type="text"
                      value={settings.customRamp}
                      onChange={(e) => updateSettings({ customRamp: e.target.value })}
                      placeholder="Light to dense characters..."
                      className="w-full p-2 rounded-md bg-zinc-900 border border-zinc-800 outline-none"
                    />
                  )}

                  {settings.rampId === "phrase" && (
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={settings.phraseText}
                        onChange={(e) => updateSettings({ phraseText: e.target.value })}
                        placeholder="Enter words or a sentence..."
                        className="w-full p-2 rounded-md bg-zinc-900 border border-zinc-700 outline-none"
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
                            className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[10px] text-zinc-300 hover:border-zinc-600"
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="pt-2 border-t border-zinc-800/80 space-y-3">
                    {(
                      [
                        ["Contrast", "contrast", 0.6, 2.4, 0.05],
                        ["Gamma", "gamma", 0.4, 1.8, 0.04],
                        ["Sharpening", "sharpening", 0, 2, 0.05],
                        ["Edge Weight", "edgeWeight", 0, 1.5, 0.05]
                      ] as const
                    ).map(([label, key, min, max, step]) => (
                      <label key={key} className="block space-y-1">
                        <span className="flex justify-between text-zinc-300">
                          <span>{label}</span>
                          <span className="font-mono-studio tabular-nums text-zinc-400">
                            {settings.mapping[key].toFixed(2)}
                          </span>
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
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-zinc-800/80">
                    <span className="text-zinc-300">Auto Background Cutout</span>
                    <button
                      onClick={() => updateSettings({ cutoutEnabled: !settings.cutoutEnabled })}
                      className={`px-3 py-1 rounded-md border text-[11px] ${
                        settings.cutoutEnabled
                          ? "bg-teal-400/10 border-teal-400/50 text-teal-300"
                          : "border-zinc-800 text-zinc-400"
                      }`}
                    >
                      {settings.cutoutEnabled ? "ON" : "OFF"}
                    </button>
                  </div>
                </div>
              )}

              {activeTab === "animate" && (
                <div className="space-y-3.5">
                  <label className="block space-y-1">
                    <span className="text-zinc-500 text-[10px] font-mono-studio uppercase">Reveal (16)</span>
                    <select
                      value={settings.revealId}
                      onChange={(e) => {
                        setRevealId(e.target.value as RevealId);
                        stageRef.current?.restartReveal();
                      }}
                      className="w-full p-2 rounded-md bg-zinc-900 border border-zinc-800 outline-none"
                    >
                      {REVEAL_REGISTRY.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} ({r.category})
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-zinc-500 text-[10px] font-mono-studio uppercase">Shader Mode</span>
                    <select
                      value={settings.shaderMode}
                      onChange={(e) => setShaderMode(e.target.value as ShaderMode)}
                      className="w-full p-2 rounded-md bg-zinc-900 border border-zinc-800 outline-none"
                    >
                      <option value="living">Living Portrait</option>
                      <option value="matrix">Matrix Rain</option>
                      <option value="glitch">Cyber Glitch</option>
                      <option value="wave">Wave Pulse</option>
                      <option value="audio">Audio-Reactive</option>
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="flex justify-between text-zinc-300">
                      <span>Motion Scale</span>
                      <span className="font-mono-studio tabular-nums text-zinc-400">{settings.motionScale.toFixed(1)}x</span>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={2.5}
                      step={0.1}
                      value={settings.motionScale}
                      onChange={(e) => updateSettings({ motionScale: Number(e.target.value) })}
                      className="w-full accent-teal-400"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="flex justify-between text-zinc-300">
                      <span>Glow</span>
                      <span className="font-mono-studio tabular-nums text-zinc-400">{settings.glow.toFixed(2)}</span>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={settings.glow}
                      onChange={(e) => updateSettings({ glow: Number(e.target.value) })}
                      className="w-full accent-teal-400"
                    />
                  </label>
                </div>
              )}

              {activeTab === "calibrate" && (
                <div className="space-y-3.5">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        updateSettings({ debugOverlay: true });
                        setCalibratingStep(0);
                        setToast("Calibration (1/3): Click left eye center");
                      }}
                      className="py-2 rounded-md bg-zinc-100 text-zinc-950 font-semibold hover:bg-white"
                    >
                      3-Click Calibrate
                    </button>
                    <button
                      onClick={() => updateSettings({ debugOverlay: !settings.debugOverlay })}
                      className={`py-2 rounded-md border ${
                        settings.debugOverlay
                          ? "bg-teal-400/10 border-teal-400/50 text-teal-300"
                          : "border-zinc-800 bg-zinc-900"
                      }`}
                    >
                      Rig Overlay
                    </button>
                  </div>
                  <select
                    value={debugTarget}
                    onChange={(e) => onSelectDebugTarget(e.target.value as "eye0" | "eye1" | "face")}
                    className="w-full p-2 rounded-md bg-zinc-900 border border-zinc-800 outline-none"
                  >
                    <option value="eye0">Left Eye</option>
                    <option value="eye1">Right Eye</option>
                    <option value="face">Face Oval</option>
                  </select>
                  <label className="block space-y-1">
                    <span className="flex justify-between text-zinc-300">
                      <span>Width</span>
                      <span className="font-mono-studio tabular-nums text-zinc-400">{rigObj.w.toFixed(3)}</span>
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
                    <span className="flex justify-between text-zinc-300">
                      <span>Height</span>
                      <span className="font-mono-studio tabular-nums text-zinc-400">{rigObj.h.toFixed(3)}</span>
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
                    className="w-full py-2 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-700"
                  >
                    Reset Rig
                  </button>
                </div>
              )}

              {activeTab === "themes" && (
                <div className="space-y-3.5">
                  <label className="block space-y-1">
                    <span className="text-zinc-500 text-[10px] font-mono-studio uppercase">Color Mode</span>
                    <select
                      value={settings.colorMode}
                      onChange={(e) => setColorMode(e.target.value as ColorMode)}
                      className="w-full p-2 rounded-md bg-zinc-900 border border-zinc-800 outline-none"
                    >
                      <option value="original">Original Color</option>
                      <option value="grayscale">Grayscale</option>
                      <option value="monochrome">Monochrome</option>
                      <option value="edge-only">Edge-Only</option>
                    </select>
                  </label>
                  <div className="pt-3 border-t border-zinc-800/80 space-y-2.5">
                    <div className="text-[10px] font-mono-studio uppercase tracking-wider text-zinc-500">
                      Custom Palette
                    </div>
                    <input
                      type="text"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      className="w-full p-2 rounded-md bg-zinc-900 border border-zinc-800 outline-none"
                    />
                    <div className="grid grid-cols-3 gap-2">
                      <label className="text-[10px] text-zinc-400 space-y-1">
                        <span>FG</span>
                        <input type="color" value={customFg} onChange={(e) => setCustomFg(e.target.value)} className="w-full h-7 rounded bg-transparent" />
                      </label>
                      <label className="text-[10px] text-zinc-400 space-y-1">
                        <span>BG</span>
                        <input type="color" value={customBg} onChange={(e) => setCustomBg(e.target.value)} className="w-full h-7 rounded bg-transparent" />
                      </label>
                      <label className="text-[10px] text-zinc-400 space-y-1">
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
                        notify("Palette saved");
                      }}
                      className="w-full py-2 rounded-md bg-zinc-100 text-zinc-950 font-semibold hover:bg-white"
                    >
                      Save Palette
                    </button>
                    {customThemes.length > 0 && (
                      <div className="space-y-1 pt-2">
                        {customThemes.map((ct) => (
                          <div key={ct.id} className="flex items-center justify-between p-1.5 rounded bg-zinc-900 border border-zinc-800">
                            <span>{ct.name}</span>
                            <button onClick={() => deleteCustomTheme(ct.id)} className="text-zinc-400 hover:text-red-400 px-1.5">
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === "export" && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-1.5">
                    <button onClick={() => exportPNG(1)} className="py-2 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-700">PNG 1x</button>
                    <button onClick={() => exportPNG(2)} className="py-2 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-700">PNG 2x</button>
                    <button onClick={() => exportPNG(4, true)} className="py-2 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-700">PNG 4x Alpha</button>
                    <button onClick={exportSVG} className="py-2 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-700">Vector SVG</button>
                    <button onClick={() => exportText("txt")} className="py-2 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-700">Plain .TXT</button>
                    <button onClick={() => exportText("asc")} className="py-2 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-700">ASCII .ASC</button>
                    <button onClick={exportHTML} className="py-2 rounded-md bg-zinc-900 border border-zinc-800 hover:border-zinc-700">Offline HTML</button>
                    <button
                      onClick={exportVideo}
                      disabled={recording}
                      className="py-2 rounded-md bg-zinc-100 text-zinc-950 font-semibold hover:bg-white disabled:opacity-50"
                    >
                      {recording ? "Recording..." : "Record 4s Clip"}
                    </button>
                  </div>
                  <div className="pt-2 border-t border-zinc-800/80 space-y-1.5">
                    <div className="text-[10px] font-mono-studio uppercase text-zinc-500">Embed Widget (iframe)</div>
                    <textarea
                      readOnly
                      rows={3}
                      value={typeof window !== "undefined" ? buildEmbedSnippets(window.location.origin).iframe : ""}
                      className="w-full p-2 rounded-md bg-zinc-900 border border-zinc-800 font-mono-studio text-[10px] outline-none"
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
                    className="w-full p-2 rounded-md bg-zinc-900 border border-zinc-800 outline-none"
                  />
                  <input
                    type="text"
                    value={sender}
                    onChange={(e) => setSender(e.target.value)}
                    placeholder="Your name"
                    className="w-full p-2 rounded-md bg-zinc-900 border border-zinc-800 outline-none"
                  />
                  <textarea
                    rows={3}
                    value={dedication}
                    onChange={(e) => setDedication(e.target.value)}
                    placeholder="Write a personal note..."
                    className="w-full p-2 rounded-md bg-zinc-900 border border-zinc-800 outline-none"
                  />
                  <input
                    type="password"
                    value={giftPassword}
                    onChange={(e) => setGiftPassword(e.target.value)}
                    placeholder="Optional password"
                    className="w-full p-2 rounded-md bg-zinc-900 border border-zinc-800 outline-none"
                  />
                  <button
                    onClick={createGiftLink}
                    className="w-full py-2 rounded-md bg-zinc-100 text-zinc-950 font-semibold hover:bg-white"
                  >
                    Generate Link
                  </button>
                  {shareUrl && (
                    <div className="p-2.5 rounded-md bg-zinc-900 border border-zinc-700 space-y-1">
                      <div className="text-[10px] font-mono-studio text-teal-300">Share Link</div>
                      <a href={shareUrl} target="_blank" rel="noreferrer" className="block break-all underline text-zinc-200">
                        {shareUrl}
                      </a>
                    </div>
                  )}
                </div>
              )}

              {activeTab === "gallery" && (
                <div className="space-y-2">
                  {galleryItems.map((item) => (
                    <div key={item.id} className="p-2.5 rounded-md bg-zinc-900/70 border border-zinc-800 flex justify-between items-center">
                      <div>
                        <div className="font-medium text-zinc-100">{item.title}</div>
                        <div className="text-[10px] text-zinc-500">
                          {item.author} · {item.themeName}
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setRevealId(item.revealId as RevealId);
                          stageRef.current?.restartReveal();
                        }}
                        className="px-2.5 py-1 rounded border border-zinc-700 text-zinc-200 hover:bg-zinc-800 text-[10px]"
                      >
                        Load
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "account" && (
                <div className="space-y-2.5">
                  {authUser ? (
                    <div className="p-2.5 rounded-md border border-zinc-800 bg-zinc-900/60 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[11px] font-medium text-zinc-100 truncate">
                          {authUser.displayName}
                        </div>
                        <div className="text-[10px] text-zinc-400 truncate">{authUser.email}</div>
                      </div>
                      <Link
                        href="/account"
                        className="shrink-0 px-2 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-[10px] text-zinc-200"
                      >
                        Manage
                      </Link>
                    </div>
                  ) : (
                    <div className="p-2.5 rounded-md border border-teal-400/30 bg-teal-400/10 space-y-2">
                      <div className="text-[11px] text-teal-100">
                        Sign in to sync cloud projects, manage plans, and create protected gift links.
                      </div>
                      <div className="flex gap-2">
                        <Link
                          href="/login?next=/studio"
                          className="flex-1 py-1.5 rounded bg-zinc-100 text-zinc-950 text-center text-[11px] font-semibold hover:bg-white"
                        >
                          Sign In
                        </Link>
                        <Link
                          href="/register?next=/studio"
                          className="flex-1 py-1.5 rounded border border-zinc-700 text-zinc-200 text-center text-[11px] hover:bg-zinc-900"
                        >
                          Register
                        </Link>
                      </div>
                    </div>
                  )}
                  <div className="text-[11px] text-zinc-400">
                    Active plan: <strong className="uppercase text-zinc-100">{tier}</strong>
                  </div>
                  {(
                    [
                      ["free", "Free — Local Studio", "₹0 · Local ASCII + PNG/TXT"],
                      ["pro", "Pro — Creator Studio", "₹299/mo · 4K Video, SVG, Gift Links"],
                      ["studio", "Studio — Commercial", "₹799/mo · Commercial + Embeds"]
                    ] as const
                  ).map(([id, name, desc]) => (
                    <button
                      key={id}
                      onClick={async () => {
                        const res = await fetch("/api/billing/checkout", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          credentials: "include",
                          body: JSON.stringify({ tier: id })
                        });
                        if (res.status === 401) {
                          notify("Sign in required to change plan");
                          return;
                        }
                        const data = await res.json();
                        if (data.tier) {
                          setTier(data.tier);
                          notify(`Plan switched to ${data.tier.toUpperCase()}`);
                        }
                      }}
                      className={`w-full p-2.5 rounded-md border text-left transition-colors ${
                        tier === id ? "border-teal-400/60 bg-teal-400/10" : "border-zinc-800 bg-zinc-900/60 hover:border-zinc-700"
                      }`}
                    >
                      <div className="font-medium text-zinc-100">{name}</div>
                      <div className="text-[10px] text-zinc-400">{desc}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </aside>
        )}
      </div>

      {/* Mobile Thumb Action Bar */}
      {!pureFullscreen && (
        <nav className="md:hidden h-14 shrink-0 border-t border-zinc-800/90 bg-[#08090c] px-2 grid grid-cols-4 gap-1.5 items-center z-40">
          <button
            onClick={toggleLeftPanel}
            className={`py-2 rounded-lg text-[11px] font-medium border transition-colors ${
              leftOpen ? "border-teal-400/50 bg-teal-400/10 text-teal-300" : "border-zinc-800 bg-zinc-900/70 text-zinc-300"
            }`}
          >
            Assets
          </button>
          <button
            onClick={() => stageRef.current?.restartReveal()}
            className="py-2 rounded-lg text-[11px] font-medium border border-zinc-800 bg-zinc-900/70 text-zinc-200"
          >
            Replay
          </button>
          <button
            onClick={() => setPaused(!paused)}
            className="py-2 rounded-lg text-[11px] font-medium border border-zinc-800 bg-zinc-900/70 text-zinc-200"
          >
            {paused ? "Play" : "Pause"}
          </button>
          <button
            onClick={toggleRightPanel}
            className={`py-2 rounded-lg text-[11px] font-medium border transition-colors ${
              rightOpen ? "border-teal-400/50 bg-teal-400/10 text-teal-300" : "border-zinc-800 bg-zinc-900/70 text-zinc-300"
            }`}
          >
            Controls
          </button>
        </nav>
      )}
    </div>
  );
}
