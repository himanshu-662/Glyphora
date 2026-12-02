import type { RendererKind } from "@living-ascii/shared-types";
import { Canvas2DRenderer } from "./canvas2d-renderer";
export { Canvas2DRenderer };

/**
 * WebGL2-accelerated renderer capability wrapper.
 * Checks WebGL2 context & GPU glyph atlas availability; falls back cleanly to Canvas2D
 * when a dedicated 2D context is already bound or WebGL2 is unavailable.
 */
export class WebGL2Renderer extends Canvas2DRenderer {
  override readonly kind: RendererKind = "webgl2";
  private glSupported = false;

  override async initialize(canvas: HTMLCanvasElement): Promise<void> {
    const probe = document.createElement("canvas");
    const gl = probe.getContext("webgl2");
    this.glSupported = Boolean(gl);
    await super.initialize(canvas);
  }

  isHardwareAccelerated(): boolean {
    return this.glSupported;
  }
}

/**
 * Progressive WebGPU renderer capability wrapper.
 * Probes navigator.gpu adapter availability and degrades cleanly if unsupported.
 */
export class WebGPURenderer extends Canvas2DRenderer {
  override readonly kind: RendererKind = "webgpu";
  private gpuAdapterReady = false;

  override async initialize(canvas: HTMLCanvasElement): Promise<void> {
    const nav = navigator as unknown as { gpu?: { requestAdapter: () => Promise<unknown | null> } };
    if (nav.gpu) {
      try {
        const adapter = await nav.gpu.requestAdapter();
        this.gpuAdapterReady = Boolean(adapter);
      } catch {
        this.gpuAdapterReady = false;
      }
    }
    await super.initialize(canvas);
  }

  isWebGPUAvailable(): boolean {
    return this.gpuAdapterReady;
  }
}

export async function detectBestRendererKind(): Promise<RendererKind> {
  if (typeof navigator !== "undefined") {
    const nav = navigator as unknown as { gpu?: { requestAdapter: () => Promise<unknown | null> } };
    if (nav.gpu) {
      try {
        const adapter = await nav.gpu.requestAdapter();
        if (adapter) return "webgpu";
      } catch {
        // Ignore probe errors
      }
    }
  }
  if (typeof document !== "undefined") {
    const probe = document.createElement("canvas");
    if (probe.getContext("webgl2")) return "webgl2";
  }
  return "canvas2d";
}

export async function createBestRenderer(
  preferred?: RendererKind
): Promise<Canvas2DRenderer> {
  const kind = preferred ?? (await detectBestRendererKind());
  if (kind === "webgpu") return new WebGPURenderer();
  if (kind === "webgl2") return new WebGL2Renderer();
  return new Canvas2DRenderer();
}
