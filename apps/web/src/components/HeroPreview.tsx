"use client";

import React, { useEffect, useRef, useState } from "react";
import type { RevealId } from "@living-ascii/shared-types";
import { createBestRenderer, Canvas2DRenderer } from "@living-ascii/graphics-core";
import { BUILTIN_THEMES, createDefaultSettings } from "@living-ascii/ascii-engine";

const HERO_REVEALS: Array<{ id: RevealId; label: string }> = [
  { id: "roseBloom", label: "Rose Bloom" },
  { id: "auroraCurtain", label: "Aurora" },
  { id: "cinematic", label: "Decode" },
  { id: "scanline", label: "Laser Scan" },
  { id: "starlightHeart", label: "Starlight" }
];

export function HeroPreview() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<Canvas2DRenderer | null>(null);
  const [themeId, setThemeId] = useState("original");
  const [revealId, setRevealId] = useState<RevealId>("roseBloom");
  const [fps, setFps] = useState(60);

  useEffect(() => {
    let rafId = 0;
    let disposed = false;

    async function start() {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const renderer = await createBestRenderer();
      if (disposed) {
        renderer.destroy();
        return;
      }
      rendererRef.current = renderer;
      await renderer.initialize(canvas);
      const settings = createDefaultSettings();
      settings.cellSize = 6;
      settings.revealId = "roseBloom";
      renderer.updateSettings(settings);
      await renderer.loadSource({ type: "url", url: "/demos/main-portrait.jpg", label: "Hero" });

      let lastFps = 0;
      const tick = (now: number) => {
        if (disposed) return;
        renderer.render(now);
        if (now - lastFps > 500) {
          setFps(renderer.getFPS());
          lastFps = now;
        }
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }

    start();
    const onResize = () => rendererRef.current?.resize();
    window.addEventListener("resize", onResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      rendererRef.current?.destroy();
    };
  }, []);

  useEffect(() => {
    const r = rendererRef.current;
    if (!r) return;
    const settings = createDefaultSettings();
    settings.cellSize = 6;
    settings.revealId = revealId;
    settings.theme = BUILTIN_THEMES.find((t) => t.id === themeId) ?? BUILTIN_THEMES[0]!;
    r.updateSettings(settings);
  }, [themeId, revealId]);

  return (
    <div className="space-y-3">
      <div className="relative w-full aspect-square max-w-[500px] mx-auto rounded-2xl overflow-hidden border border-zinc-800 bg-[#050608] shadow-2xl">
        <canvas
          ref={canvasRef}
          className="w-full h-full block cursor-crosshair"
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            rendererRef.current?.setPointer(
              (e.clientX - rect.left) / rect.width,
              (e.clientY - rect.top) / rect.height,
              true
            );
          }}
          onPointerLeave={() => rendererRef.current?.setPointer(0.5, 0.5, false)}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            rendererRef.current?.spawnShockwave(e.clientX - rect.left, e.clientY - rect.top, performance.now());
          }}
        />

        {/* Top-left live telemetry */}
        <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2 px-2.5 py-1 rounded-md bg-zinc-950/80 border border-zinc-800/90 font-mono-studio text-[10px] text-zinc-300 backdrop-blur-md">
          <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
          <span className="tabular-nums">{fps} FPS</span>
          <span className="text-zinc-600">·</span>
          <span className="text-zinc-400">Move cursor / Click</span>
        </div>

        {/* Top-right Replay button */}
        <button
          onClick={() => rendererRef.current?.restartReveal(performance.now())}
          className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-zinc-950/80 hover:bg-zinc-900 border border-zinc-800 font-mono-studio text-[10px] text-zinc-200 backdrop-blur-md transition-colors"
        >
          ↻ Replay
        </button>

        {/* Bottom quick theme & reveal bar */}
        <div className="absolute bottom-3 left-3 right-3 p-2 rounded-xl bg-zinc-950/85 border border-zinc-800/90 backdrop-blur-md flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            {BUILTIN_THEMES.slice(0, 5).map((th) => (
              <button
                key={th.id}
                onClick={() => setThemeId(th.id)}
                title={th.name}
                className={`w-5 h-5 rounded border transition-transform ${
                  themeId === th.id ? "border-teal-400 scale-110" : "border-zinc-700 opacity-75 hover:opacity-100"
                }`}
                style={{ background: th.foreground }}
              />
            ))}
          </div>
          <div className="flex items-center gap-1 flex-wrap">
            {HERO_REVEALS.map((rev) => (
              <button
                key={rev.id}
                onClick={() => {
                  setRevealId(rev.id);
                  rendererRef.current?.restartReveal(performance.now());
                }}
                className={`px-2 py-0.5 rounded font-mono-studio text-[10px] transition-colors ${
                  revealId === rev.id
                    ? "bg-teal-400/15 text-teal-300 border border-teal-400/40"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {rev.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
