"use client";

import React, { useEffect, useRef, useState } from "react";
import { createBestRenderer, Canvas2DRenderer } from "@living-ascii/graphics-core";
import { createDefaultSettings } from "@living-ascii/ascii-engine";

export function CompareSlider() {
  const [split, setSplit] = useState(50);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<Canvas2DRenderer | null>(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    let rafId = 0;
    let disposed = false;

    async function init() {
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
      settings.revealId = "fadeIn";
      renderer.updateSettings(settings);
      await renderer.loadSource({ type: "url", url: "/demos/main-portrait.jpg", label: "Compare" });

      const tick = (now: number) => {
        if (disposed) return;
        renderer.render(now);
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }

    init();
    const onResize = () => rendererRef.current?.resize();
    window.addEventListener("resize", onResize);
    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      rendererRef.current?.destroy();
    };
  }, []);

  const updateFromClientX = (clientX: number, el: HTMLDivElement) => {
    const rect = el.getBoundingClientRect();
    const pct = Math.min(96, Math.max(4, ((clientX - rect.left) / rect.width) * 100));
    setSplit(pct);
  };

  return (
    <div
      className="relative w-full max-w-3xl mx-auto aspect-square sm:aspect-[16/10] rounded-2xl overflow-hidden border border-zinc-800 bg-[#050608] select-none cursor-ew-resize"
      onPointerDown={(e) => {
        draggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromClientX(e.clientX, e.currentTarget);
      }}
      onPointerMove={(e) => {
        if (draggingRef.current) updateFromClientX(e.clientX, e.currentTarget);
      }}
      onPointerUp={(e) => {
        draggingRef.current = false;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      }}
    >
      {/* Right / Full layer: Live ASCII Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />

      {/* Left clipped layer: Original Source Photo */}
      <div
        className="absolute inset-0 overflow-hidden bg-[#050608]"
        style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
      >
        <img
          src="/demos/main-portrait.jpg"
          alt="Original portrait"
          className="w-full h-full object-contain pointer-events-none"
        />
      </div>

      {/* Labels */}
      <div className="pointer-events-none absolute top-3 left-3 px-2.5 py-1 rounded bg-zinc-950/80 border border-zinc-800 font-mono-studio text-[10px] text-zinc-300">
        ORIGINAL PHOTO
      </div>
      <div className="pointer-events-none absolute top-3 right-3 px-2.5 py-1 rounded bg-zinc-950/80 border border-zinc-800 font-mono-studio text-[10px] text-teal-300">
        GLYPHORA ASCII
      </div>

      {/* Divider Line & Handle */}
      <div
        className="pointer-events-none absolute top-0 bottom-0 w-px bg-teal-400/80"
        style={{ left: `${split}%` }}
      >
        <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-zinc-950 border border-teal-400 flex items-center justify-center text-[11px] text-teal-300 shadow-lg">
          ↔
        </div>
      </div>
    </div>
  );
}
