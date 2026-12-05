"use client";

import React, { useEffect, useRef } from "react";
import type { MediaSource } from "@living-ascii/shared-types";
import { createBestRenderer, Canvas2DRenderer } from "@living-ascii/graphics-core";
import { autoDetectPortraitRig, buildRigFromThreeClicks } from "@living-ascii/facial-rig";
import { loadSessionAssetBlob, loadSessionProject, saveSessionAssetBlob } from "@living-ascii/storage";
import { BUILTIN_THEMES } from "@living-ascii/ascii-engine";
import { useStudioStore } from "@/store/studioStore";

export interface StudioStageHandle {
  loadSource: (source: MediaSource, label?: string) => Promise<void>;
  loadDemo: () => Promise<void>;
  restartReveal: () => void;
  captureFrame: (scale?: number, transparent?: boolean) => Promise<Blob>;
  getCanvas: () => HTMLCanvasElement | null;
  getGrid: () => ReturnType<Canvas2DRenderer["getGrid"]>;
}

interface StudioStageProps {
  stageRef: React.MutableRefObject<StudioStageHandle | null>;
  debugTarget: "eye0" | "eye1" | "face";
  onSelectDebugTarget: (t: "eye0" | "eye1" | "face") => void;
}

export function StudioStage({ stageRef, debugTarget, onSelectDebugTarget }: StudioStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<Canvas2DRenderer | null>(null);
  const calibrationPointsRef = useRef<Array<{ x: number; y: number }>>([]);
  const dragHandleRef = useRef<{ key: "eye0" | "eye1" | "face"; kind: "move" | "w" | "h" } | null>(null);
  const suppressClickRef = useRef(false);

  const settings = useStudioStore((s) => s.settings);
  const paused = useStudioStore((s) => s.paused);

  // Sync settings to renderer without triggering React frame re-renders
  useEffect(() => {
    rendererRef.current?.updateSettings(settings);
  }, [settings]);

  useEffect(() => {
    const r = rendererRef.current;
    if (!r) return;
    if (paused) r.pause();
    else r.resume();
  }, [paused]);

  useEffect(() => {
    let rafId = 0;
    let disposed = false;

    async function boot() {
      const canvas = canvasRef.current;
      if (!canvas) return;

      useStudioStore.getState().hydrateCustomThemes();
      const restored = loadSessionProject();
      if (restored) {
        const theme =
          BUILTIN_THEMES.find((t) => t.id === restored.themeId) ??
          useStudioStore.getState().customThemes.find((t) => t.id === restored.themeId) ??
          BUILTIN_THEMES[0]!;
        useStudioStore.getState().updateSettings({
          cellSize: restored.cellSize,
          rampId: restored.rampId,
          customRamp: restored.customRamp,
          shaderMode: restored.shaderMode,
          revealId: restored.revealId,
          theme,
          rig: restored.rig
        });
      }

      const renderer = await createBestRenderer();
      if (disposed) {
        renderer.destroy();
        return;
      }
      rendererRef.current = renderer;
      useStudioStore.getState().setRendererKind(renderer.kind);
      await renderer.initialize(canvas);
      renderer.updateSettings(useStudioStore.getState().settings);

      const loadDemo = async () => {
        useStudioStore.getState().setSourceLabel("DEMO");
        await renderer.loadSource({ type: "url", url: "/demos/main-portrait.jpg", label: "Demo" });
      };

      const loadSource = async (source: MediaSource, label?: string) => {
        if (source.type === "image" || source.type === "gif") {
          await saveSessionAssetBlob("current_media", source.file);
          useStudioStore.getState().setSourceLabel(label || "UPLOADED");
        } else if (source.type === "video") {
          useStudioStore.getState().setSourceLabel("VIDEO");
        } else if (source.type === "webcam") {
          useStudioStore.getState().setSourceLabel("LIVE");
        }
        await renderer.loadSource(source);

        // Automatically detect eyes & face relative to newly uploaded images
        if (source.type === "image" || source.type === "gif") {
          const img = renderer.getSourceImage();
          if (img) {
            const detected = await autoDetectPortraitRig(img);
            if (detected) {
              useStudioStore.getState().updateRig(detected);
            }
          }
        }
      };

      stageRef.current = {
        loadSource,
        loadDemo,
        restartReveal: () => renderer.restartReveal(performance.now()),
        captureFrame: (scale = 1, transparent = false) => renderer.captureFrame(scale, transparent),
        getCanvas: () => canvasRef.current,
        getGrid: () => renderer.getGrid()
      };

      // Restore temporary session image if present, otherwise load built-in demo
      const cachedBlob = await loadSessionAssetBlob("current_media");
      if (cachedBlob && !disposed) {
        const file = new File([cachedBlob], "session-image", { type: cachedBlob.type || "image/jpeg" });
        await loadSource({ type: "image", file }, "UPLOADED");
      } else if (!disposed) {
        await loadDemo();
      }

      let lastFpsPush = 0;
      const loop = (now: number) => {
        if (disposed) return;
        renderer.render(now);
        drawDebugOverlay();
        if (now - lastFpsPush > 500) {
          useStudioStore.getState().setFps(renderer.getFPS());
          lastFpsPush = now;
        }
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    }

    const drawDebugOverlay = () => {
      const ov = overlayRef.current;
      const r = rendererRef.current;
      if (!ov || !r) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vw = ov.clientWidth || window.innerWidth;
      const vh = ov.clientHeight || window.innerHeight;
      if (ov.width !== Math.floor(vw * dpr) || ov.height !== Math.floor(vh * dpr)) {
        ov.width = Math.floor(vw * dpr);
        ov.height = Math.floor(vh * dpr);
      }
      const octx = ov.getContext("2d");
      if (!octx) return;
      octx.setTransform(dpr, 0, 0, dpr, 0, 0);
      octx.clearRect(0, 0, vw, vh);

      const st = useStudioStore.getState();
      if (!st.settings.debugOverlay) return;
      const grid = r.getGrid();
      if (!grid || !grid.drawW || !grid.drawH) return;

      const shapes = [
        { key: "face" as const, obj: st.settings.rig.face, color: "#00ff88" },
        { key: "eye0" as const, obj: st.settings.rig.eyes[0], color: "#00f5d4" },
        { key: "eye1" as const, obj: st.settings.rig.eyes[1], color: "#00f5d4" }
      ];

      for (const { key, obj, color } of shapes) {
        const cx = grid.drawX + obj.x * grid.drawW;
        const cy = grid.drawY + obj.y * grid.drawH;
        const rx = obj.w * grid.drawW;
        const ry = obj.h * grid.drawH;
        const selected = debugTarget === key;

        octx.strokeStyle = selected ? "#ffe600" : color;
        octx.lineWidth = selected ? 2.2 : 1.5;
        octx.beginPath();
        octx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        octx.stroke();

        const handles: Array<[number, number]> = [
          [cx, cy],
          [cx + rx, cy],
          [cx, cy + ry]
        ];
        for (const [hx, hy] of handles) {
          octx.fillStyle = selected ? "#ffe600" : color;
          octx.beginPath();
          octx.arc(hx, hy, 5, 0, Math.PI * 2);
          octx.fill();
          octx.strokeStyle = "#050608";
          octx.lineWidth = 1.5;
          octx.stroke();
        }
      }
    };

    boot();

    const onResize = () => rendererRef.current?.resize();
    window.addEventListener("resize", onResize);
    const ro = new ResizeObserver(() => rendererRef.current?.resize());
    if (canvasRef.current?.parentElement) {
      ro.observe(canvasRef.current.parentElement);
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      const k = e.key.toLowerCase();
      if (k === "h") useStudioStore.getState().toggleHud();
      else if (k === " ") {
        e.preventDefault();
        useStudioStore.getState().setPaused(!useStudioStore.getState().paused);
      } else if (k === "r") {
        rendererRef.current?.restartReveal(performance.now());
      } else if (k === "escape") {
        useStudioStore.getState().setCalibratingStep(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) stageRef.current?.loadSource({ type: "image", file }, "UPLOADED");
          break;
        }
      }
    };
    window.addEventListener("paste", onPaste);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("paste", onPaste);
      rendererRef.current?.destroy();
    };
  }, [debugTarget, stageRef]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const st = useStudioStore.getState();
    const grid = rendererRef.current?.getGrid();
    if (!st.settings.debugOverlay || st.calibratingStep !== null || !grid) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const lx = e.clientX - rect.left;
    const ly = e.clientY - rect.top;

    const shapes = [
      { key: "eye1" as const, obj: st.settings.rig.eyes[1] },
      { key: "eye0" as const, obj: st.settings.rig.eyes[0] },
      { key: "face" as const, obj: st.settings.rig.face }
    ];
    for (const { key, obj } of shapes) {
      const cx = grid.drawX + obj.x * grid.drawW;
      const cy = grid.drawY + obj.y * grid.drawH;
      const rx = obj.w * grid.drawW;
      const ry = obj.h * grid.drawH;
      if (Math.hypot(lx - cx, ly - cy) <= 12) {
        dragHandleRef.current = { key, kind: "move" };
      } else if (Math.hypot(lx - (cx + rx), ly - cy) <= 12) {
        dragHandleRef.current = { key, kind: "w" };
      } else if (Math.hypot(lx - cx, ly - (cy + ry)) <= 12) {
        dragHandleRef.current = { key, kind: "h" };
      }
      if (dragHandleRef.current) {
        onSelectDebugTarget(key);
        e.currentTarget.setPointerCapture(e.pointerId);
        break;
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const lx = e.clientX - rect.left;
    const ly = e.clientY - rect.top;
    rendererRef.current?.setPointer(lx / Math.max(1, rect.width), ly / Math.max(1, rect.height), true);
    const drag = dragHandleRef.current;
    const grid = rendererRef.current?.getGrid();
    if (!drag || !grid || !grid.drawW || !grid.drawH) return;

    const nx = Math.min(1, Math.max(0, (lx - grid.drawX) / grid.drawW));
    const ny = Math.min(1, Math.max(0, (ly - grid.drawY) / grid.drawH));
    const rig = structuredClone(useStudioStore.getState().settings.rig);
    const target = drag.key === "eye0" ? rig.eyes[0] : drag.key === "eye1" ? rig.eyes[1] : rig.face;
    if (drag.kind === "move") {
      target.x = nx;
      target.y = ny;
    } else if (drag.kind === "w") {
      target.w = Math.min(0.45, Math.max(0.015, Math.abs(nx - target.x)));
    } else {
      target.h = Math.min(0.45, Math.max(0.01, Math.abs(ny - target.y)));
    }
    rig.source = "debug-edit";
    useStudioStore.getState().updateRig(rig);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragHandleRef.current) {
      dragHandleRef.current = null;
      suppressClickRef.current = true;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const lx = e.clientX - rect.left;
    const ly = e.clientY - rect.top;
    const st = useStudioStore.getState();
    const grid = rendererRef.current?.getGrid();
    if (st.calibratingStep !== null && grid && grid.drawW && grid.drawH) {
      const nx = Math.min(1, Math.max(0, (lx - grid.drawX) / grid.drawW));
      const ny = Math.min(1, Math.max(0, (ly - grid.drawY) / grid.drawH));
      calibrationPointsRef.current.push({ x: nx, y: ny });
      const nextStep = st.calibratingStep + 1;
      if (nextStep < 3) {
        st.setCalibratingStep(nextStep);
        st.setToast(
          nextStep === 1
            ? "Calibration (2/3): Click the RIGHT eye center."
            : "Calibration (3/3): Click the bottom of the CHIN."
        );
      } else {
        const [p0, p1, p2] = calibrationPointsRef.current;
        if (p0 && p1 && p2) {
          st.updateRig(buildRigFromThreeClicks(p0, p1, p2, st.settings.rig.wind));
        }
        calibrationPointsRef.current = [];
        st.setCalibratingStep(null);
        st.setToast("Calibration complete! Facial rig updated.");
        setTimeout(() => useStudioStore.getState().setToast(null), 3000);
      }
      return;
    }
    rendererRef.current?.spawnShockwave(lx, ly, performance.now());
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    if (file.type.startsWith("video/")) {
      stageRef.current?.loadSource({ type: "video", file }, "VIDEO");
    } else if (file.type === "image/gif") {
      stageRef.current?.loadSource({ type: "gif", file }, "GIF");
    } else if (file.type.startsWith("image/")) {
      stageRef.current?.loadSource({ type: "image", file }, "UPLOADED");
    }
  };

  return (
    <div
      className="relative w-full h-full overflow-hidden"
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block touch-none" />
      <canvas
        ref={overlayRef}
        className="absolute inset-0 w-full h-full block cursor-crosshair touch-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => rendererRef.current?.setPointer(0.5, 0.5, false)}
        onClick={handleClick}
      />
    </div>
  );
}
