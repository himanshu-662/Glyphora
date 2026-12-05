import type {
  ASCIIGrid,
  ASCIIRenderer,
  MediaSource,
  RenderSettings,
  RendererKind
} from "@living-ascii/shared-types";
import {
  buildASCIIGridFromRGBA,
  computeGridLayout,
  createDefaultSettings,
  hexToRgba,
  resolveCellColor
} from "@living-ascii/ascii-engine";
import {
  BlinkController,
  ShockwavePool,
  evaluateRevealTransform
} from "@living-ascii/animation-engine";

const SCRAMBLE = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!@#$%^&*+=?";

export class Canvas2DRenderer implements ASCIIRenderer {
  readonly kind: RendererKind = "canvas2d";
  protected canvas: HTMLCanvasElement | null = null;
  protected ctx: CanvasRenderingContext2D | null = null;
  protected offCanvas: HTMLCanvasElement;
  protected offCtx: CanvasRenderingContext2D;
  protected glowCanvas: HTMLCanvasElement;
  protected glowCtx: CanvasRenderingContext2D;

  protected settings: RenderSettings = createDefaultSettings();
  protected grid: ASCIIGrid | null = null;
  protected sourceImage: HTMLImageElement | null = null;
  protected videoEl: HTMLVideoElement | null = null;
  protected objectUrl: string | null = null;
  protected webcamStream: MediaStream | null = null;
  protected sourceKind: "image" | "video" | "webcam" = "image";

  protected blinkCtrl = new BlinkController(0);
  protected shockwaves = new ShockwavePool(12);
  protected matrixDrops: Array<{ y: number; speed: number }> = [];
  protected pointer = { x: 0.5, y: 0.5, active: false };
  protected gaze = { x: 0, y: 0 };
  protected eyelidSamples: Array<{ ch: string; r: number; g: number; b: number; lum: number } | null> = [null, null];
  protected revealStart = performance.now();
  protected paused = false;
  protected fpsAvg = 60;
  protected lastFrameTime = 0;

  constructor() {
    this.offCanvas = document.createElement("canvas");
    this.offCtx = this.offCanvas.getContext("2d", { willReadFrequently: true })!;
    this.glowCanvas = document.createElement("canvas");
    this.glowCtx = this.glowCanvas.getContext("2d")!;
  }

  async initialize(canvas: HTMLCanvasElement): Promise<void> {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.resize();
  }

  resize(): void {
    if (!this.canvas || !this.ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.canvas.width = Math.max(1, Math.floor(w * dpr));
    this.canvas.height = Math.max(1, Math.floor(h * dpr));
    this.glowCanvas.width = Math.max(1, Math.floor(this.canvas.width * 0.5));
    this.glowCanvas.height = Math.max(1, Math.floor(this.canvas.height * 0.5));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (this.sourceImage && this.sourceKind === "image") {
      this.rebuildStaticGrid();
    }
  }

  private cleanupMedia(): void {
    if (this.webcamStream) {
      this.webcamStream.getTracks().forEach((t) => t.stop());
      this.webcamStream = null;
    }
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
    }
    if (this.videoEl) {
      this.videoEl.pause();
      this.videoEl.srcObject = null;
      this.videoEl.removeAttribute("src");
    }
  }

  async loadSource(source: MediaSource): Promise<void> {
    this.cleanupMedia();
    if (source.type === "webcam") {
      this.sourceKind = "webcam";
      this.webcamStream = source.stream;
      const v = this.ensureVideoEl();
      v.srcObject = source.stream;
      await v.play();
      this.revealStart = performance.now();
      return;
    }

    if (source.type === "video") {
      this.sourceKind = "video";
      const url = URL.createObjectURL(source.file);
      this.objectUrl = url;
      const v = this.ensureVideoEl();
      v.src = url;
      v.loop = true;
      v.muted = true;
      await new Promise<void>((resolve, reject) => {
        v.onloadeddata = () => resolve();
        v.onerror = () => reject(new Error("Failed to load video"));
      });
      await v.play();
      this.revealStart = performance.now();
      return;
    }

    // image, gif, or url
    this.sourceKind = "image";
    const img = new Image();
    img.crossOrigin = "anonymous";
    const src =
      source.type === "url"
        ? source.url
        : (() => {
            const u = URL.createObjectURL(source.file);
            this.objectUrl = u;
            return u;
          })();

    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Failed to load image"));
      img.src = src;
    });

    this.sourceImage = img;
    this.revealStart = performance.now();
    this.rebuildStaticGrid();
  }

  private ensureVideoEl(): HTMLVideoElement {
    if (!this.videoEl) {
      this.videoEl = document.createElement("video");
      this.videoEl.playsInline = true;
      this.videoEl.muted = true;
      this.videoEl.loop = true;
    }
    return this.videoEl;
  }

  updateSettings(settings: RenderSettings): void {
    const needsRebuild =
      settings.cellSize !== this.settings.cellSize ||
      settings.rampId !== this.settings.rampId ||
      settings.customRamp !== this.settings.customRamp ||
      settings.phraseText !== this.settings.phraseText ||
      settings.cutoutEnabled !== this.settings.cutoutEnabled ||
      settings.cutoutTolerance !== this.settings.cutoutTolerance ||
      settings.cutoutFeather !== this.settings.cutoutFeather ||
      settings.mapping.contrast !== this.settings.mapping.contrast ||
      settings.mapping.gamma !== this.settings.mapping.gamma ||
      settings.mapping.sharpening !== this.settings.mapping.sharpening ||
      settings.mapping.edgeWeight !== this.settings.mapping.edgeWeight ||
      settings.theme.isPaper !== this.settings.theme.isPaper ||
      JSON.stringify(settings.rig) !== JSON.stringify(this.settings.rig);

    this.settings = settings;
    if (needsRebuild && this.sourceImage && this.sourceKind === "image") {
      this.rebuildStaticGrid();
    }
  }

  setPointer(nx: number, ny: number, active: boolean): void {
    this.pointer = { x: nx, y: ny, active };
  }

  spawnShockwave(x: number, y: number, now = performance.now()): void {
    this.shockwaves.spawn(x, y, now);
  }

  restartReveal(now = performance.now()): void {
    this.revealStart = now;
  }

  getFPS(): number {
    return Math.round(this.fpsAvg);
  }

  getGrid(): ASCIIGrid | null {
    return this.grid;
  }

  getSourceImage(): HTMLImageElement | null {
    return this.sourceImage;
  }

  private rebuildStaticGrid(): void {
    if (!this.sourceImage || !this.canvas) return;
    const vw = this.canvas.clientWidth || window.innerWidth;
    const vh = this.canvas.clientHeight || window.innerHeight;
    const w = this.sourceImage.naturalWidth || this.sourceImage.width;
    const h = this.sourceImage.naturalHeight || this.sourceImage.height;
    this.sampleToGrid(this.sourceImage, w, h, vw, vh);
  }

  private sampleToGrid(
    source: CanvasImageSource,
    srcW: number,
    srcH: number,
    vw: number,
    vh: number
  ): void {
    const layout = computeGridLayout(srcW, srcH, vw, vh, this.settings.cellSize);
    this.offCanvas.width = layout.cols;
    this.offCanvas.height = layout.rows;
    this.offCtx.save();
    if (this.sourceKind === "webcam") {
      this.offCtx.translate(layout.cols, 0);
      this.offCtx.scale(-1, 1);
    }
    this.offCtx.drawImage(source, 0, 0, layout.cols, layout.rows);
    this.offCtx.restore();

    const rgba = this.offCtx.getImageData(0, 0, layout.cols, layout.rows).data;
    this.grid = buildASCIIGridFromRGBA(rgba, layout, this.settings);
    this.sampleEyelidColors();
    if (this.matrixDrops.length !== layout.cols) {
      this.matrixDrops = Array.from({ length: layout.cols }, () => ({
        y: Math.random() * -40,
        speed: 14 + Math.random() * 24
      }));
    }
  }

  private sampleEyelidColors(): void {
    const grid = this.grid;
    if (!grid) return;
    this.eyelidSamples = this.settings.rig.eyes.map((eye) => {
      const sampleCol = Math.min(grid.cols - 1, Math.max(0, Math.round(eye.x * grid.cols)));
      const sampleRow = Math.min(
        grid.rows - 1,
        Math.max(0, Math.round((eye.y - eye.h * 1.35) * grid.rows))
      );
      const c = grid.cells[sampleRow * grid.cols + sampleCol];
      if (!c) return null;
      return { ch: ":", r: c.r, g: c.g, b: c.b, lum: c.lum };
    });
  }

  render(timestamp: number): void {
    if (this.paused || !this.canvas || !this.ctx) return;

    if (this.lastFrameTime > 0) {
      const dt = Math.max(1, timestamp - this.lastFrameTime);
      this.fpsAvg = this.fpsAvg * 0.9 + (1000 / dt) * 0.1;
    }
    this.lastFrameTime = timestamp;

    const vw = this.canvas.clientWidth || window.innerWidth;
    const vh = this.canvas.clientHeight || window.innerHeight;

    if (
      (this.sourceKind === "video" || this.sourceKind === "webcam") &&
      this.videoEl &&
      this.videoEl.readyState >= 2
    ) {
      this.sampleToGrid(
        this.videoEl,
        this.videoEl.videoWidth || 640,
        this.videoEl.videoHeight || 480,
        vw,
        vh
      );
    }

    this.drawGrid(this.ctx, vw, vh, timestamp, false);
  }

  protected drawGrid(
    ctx: CanvasRenderingContext2D,
    vw: number,
    vh: number,
    now: number,
    transparentBg: boolean
  ): void {
    const { theme, motionScale, shaderMode } = this.settings;
    const isPaper = Boolean(theme.isPaper);

    if (transparentBg) {
      ctx.clearRect(0, 0, vw, vh);
    } else {
      ctx.fillStyle = theme.background;
      ctx.fillRect(0, 0, vw, vh);
    }

    const grid = this.grid;
    if (!grid || grid.cells.length === 0) return;

    const t = now * 0.001;
    const audioBoost = this.settings.audio.active ? 1 + this.settings.audio.bass * 1.4 : 1;
    const motion = motionScale * (this.settings.audio.active ? 1 + this.settings.audio.overall * 0.8 : 1);

    if (shaderMode === "matrix") {
      for (let c = 0; c < grid.cols; c++) {
        const drop = this.matrixDrops[c];
        if (!drop) continue;
        drop.y += drop.speed * 0.016 * Math.max(0.3, motion);
        if (drop.y > grid.rows + 14) drop.y = Math.random() * -20;
      }
    }

    const activeRipples = this.shockwaves.getActive(now);
    const blinkAmount =
      shaderMode === "living" && motion > 0
        ? this.blinkCtrl.update(now, this.settings.blinkEnabled)
        : 0;

    // Smooth gaze toward cursor relative to actual eye midpoint (or subtle idle wander)
    const eyes = this.settings.rig.eyes;
    const eyeMidX = grid.drawX + ((eyes[0].x + eyes[1].x) * 0.5) * grid.drawW;
    const eyeMidY = grid.drawY + ((eyes[0].y + eyes[1].y) * 0.5) * grid.drawH;
    const wanderX = Math.sin(t * 0.65) * 0.25;
    const wanderY = Math.cos(t * 0.45) * 0.15;
    const targetGazeX = this.settings.eyeTrackingEnabled
      ? this.pointer.active
        ? Math.max(-1, Math.min(1, (this.pointer.x * vw - eyeMidX) / 260))
        : wanderX
      : 0;
    const targetGazeY = this.settings.eyeTrackingEnabled
      ? this.pointer.active
        ? Math.max(-1, Math.min(1, (this.pointer.y * vh - eyeMidY) / 220))
        : wanderY
      : 0;
    this.gaze.x += (targetGazeX - this.gaze.x) * 0.14;
    this.gaze.y += (targetGazeY - this.gaze.y) * 0.14;
    const gazeX = this.gaze.x;
    const gazeY = this.gaze.y;

    const revealElapsed = (now - this.revealStart) / Math.max(200, this.settings.revealDuration);
    const isRevealing = revealElapsed < 1 || this.settings.revealLoop || this.settings.revealId === "fadeLoop" || this.settings.revealId === "fadeOut";

    const faceOriginX = grid.drawX + this.settings.rig.face.x * grid.drawW;
    const faceOriginY = grid.drawY + this.settings.rig.face.y * grid.drawH;

    let cameraZoomed = false;
    if (
      revealElapsed < 1 &&
      (this.settings.revealId === "cinematic" ||
        this.settings.revealId === "roseBloom" ||
        this.settings.revealId === "starlightHeart")
    ) {
      const zEase = 1 - Math.pow(1 - Math.min(1, revealElapsed), 3);
      const zoom = 1.12 - 0.12 * zEase;
      ctx.save();
      ctx.translate(faceOriginX, faceOriginY);
      ctx.scale(zoom, zoom);
      ctx.translate(-faceOriginX, -faceOriginY);
      cameraZoomed = true;
    }

    if (!isPaper && this.settings.spotlightEnabled && this.pointer.active) {
      const sx = this.pointer.x * vw;
      const sy = this.pointer.y * vh;
      const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, 240);
      grad.addColorStop(0, hexToRgba(theme.accent, 0.09 * audioBoost));
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, vw, vh);
    }

    ctx.font = `600 ${Math.round(grid.cellH * 1.02)}px ui-monospace, Menlo, Consolas, monospace`;
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";

    for (let i = 0; i < grid.cells.length; i++) {
      const cell = grid.cells[i];
      if (!cell) continue;

      let px = grid.drawX + (cell.col + 0.5) * grid.cellW;
      let py = grid.drawY + (cell.row + 0.5) * grid.cellH;
      let ch = cell.ch;
      let boost = audioBoost;
      let customColor: string | null = null;
      let cellAlpha = 1;

      if (isRevealing) {
        const rev = evaluateRevealTransform(cell, grid, this.settings, revealElapsed, t, px, py);
        if (!rev.visible) continue;
        if (rev.px !== undefined) px = rev.px;
        if (rev.py !== undefined) py = rev.py;
        if (rev.ch !== undefined) ch = rev.ch;
        if (rev.alpha !== undefined) cellAlpha = rev.alpha;
        if (rev.boost !== undefined) boost *= rev.boost;
        if (rev.customColor !== undefined) customColor = rev.customColor;
      }

      if (shaderMode === "living" && motion > 0) {
        if (this.settings.breathingEnabled && cell.isBody) {
          const breath = Math.sin(t * 1.7) * 2.5 * motion * (cell.ny - 0.5);
          py -= breath;
          px += Math.sin(t * 1.7) * 1.2 * motion * (cell.nx - 0.5);
        }
        if (this.settings.windEnabled && cell.isHair) {
          const gust = Math.sin(t * 2.4 + cell.ny * 8 + cell.seed * 0.01) * 0.5 + 0.5;
          px += this.settings.rig.wind.x * gust * 4.5 * motion;
          py += this.settings.rig.wind.y * gust * 2.5 * motion;
        }
        if (cell.eyeIndex >= 0) {
          // 1. Move the pupil/iris inside the eye socket toward the cursor
          const shiftCol = Math.round(gazeX * 2.4 * motion);
          const shiftRow = Math.round(gazeY * 1.4 * motion);
          const srcCol = cell.col - shiftCol;
          const srcRow = cell.row - shiftRow;
          let activeCell = cell;
          if (
            srcCol >= 0 &&
            srcCol < grid.cols &&
            srcRow >= 0 &&
            srcRow < grid.rows &&
            Math.abs(cell.eyeRelX) < 0.88
          ) {
            const src = grid.cells[srcRow * grid.cols + srcCol];
            if (src && src.eyeIndex === cell.eyeIndex) {
              ch = src.ch;
              activeCell = src;
              customColor = resolveCellColor(src, this.settings, boost);
            }
          }

          // 2. Supernatural curved eyelid closure from top to bottom with sampled skin tone
          if (blinkAmount > 0.02) {
            const arch = Math.sqrt(Math.max(0.15, 1 - cell.eyeRelX * cell.eyeRelX));
            const lidLine = (-1 + 2.2 * blinkAmount) * arch;
            if (cell.eyeRelY < lidLine - 0.32) {
              const lid = this.eyelidSamples[cell.eyeIndex];
              ch = lid ? lid.ch : ":";
              if (isPaper) {
                customColor = `rgba(145,140,132,${cell.alpha * 0.75})`;
              } else if (lid && this.settings.colorMode === "original" && theme.id === "original") {
                customColor = `rgba(${lid.r},${lid.g},${lid.b},${cell.alpha})`;
              } else {
                customColor = resolveCellColor(activeCell, this.settings, 0.55);
              }
            } else if (cell.eyeRelY < lidLine + 0.32 && blinkAmount > 0.05) {
              ch = "-";
              customColor = isPaper
                ? `rgba(20,20,20,${cell.alpha})`
                : this.settings.colorMode === "original" && theme.id === "original"
                  ? `rgba(28,22,20,${cell.alpha})`
                  : resolveCellColor(activeCell, this.settings, 0.25);
            }
          }
        }
      } else if (shaderMode === "matrix") {
        const drop = this.matrixDrops[cell.col];
        const dist = drop ? drop.y - cell.row : 99;
        if (dist >= 0 && dist < 10) {
          boost *= 1.5 - dist * 0.1;
          if (dist < 1.5) ch = SCRAMBLE[(cell.seed + Math.floor(t * 30)) % SCRAMBLE.length]!;
        } else {
          boost *= 0.75;
        }
      } else if (shaderMode === "glitch" && motion > 0 && !this.settings.reduceFlashing) {
        const band = Math.sin(cell.ny * 28 + t * 14);
        if (band > 0.92) {
          px += Math.sin(t * 50 + cell.row) * 10 * motion;
          ch = SCRAMBLE[(cell.seed + Math.floor(t * 40)) % SCRAMBLE.length]!;
          boost *= 1.45;
        }
      } else if (shaderMode === "wave" && motion > 0) {
        px += Math.sin(cell.ny * 10 - t * 3.5 + cell.nx * 4) * 4.5 * motion;
        py += Math.cos(cell.nx * 10 - t * 3.0) * 2.5 * motion;
      } else if (shaderMode === "audio") {
        const wave = Math.sin(cell.ny * 12 - t * 5) * this.settings.audio.mid * 6;
        px += wave;
        boost *= 1 + this.settings.audio.treble * 0.9;
      }

      if (this.settings.repulsionEnabled && this.pointer.active && motion > 0) {
        const dx = px - this.pointer.x * vw;
        const dy = py - this.pointer.y * vh;
        const d = Math.hypot(dx, dy);
        if (d < 85 && d > 0.1) {
          const force = (1 - d / 85) * 6 * motion;
          px += (dx / d) * force;
          py += (dy / d) * force;
          boost = Math.max(boost, 1.3);
        }
      }

      for (const rp of activeRipples) {
        const age = (now - rp.startTime) * 0.001;
        const radius = age * 460;
        const dx = px - rp.x;
        const dy = py - rp.y;
        const d = Math.hypot(dx, dy);
        const diff = Math.abs(d - radius);
        if (diff < 36 && d > 0.1) {
          const amp = (1 - diff / 36) * (1 - age / 1.6) * 10 * motion;
          px += (dx / d) * amp;
          py += (dy / d) * amp;
          boost = Math.max(boost, 1.4);
        }
      }

      ctx.globalAlpha = cellAlpha;
      ctx.fillStyle = customColor || resolveCellColor(cell, this.settings, boost);
      ctx.fillText(ch, px, py);
    }
    ctx.globalAlpha = 1;

    if (cameraZoomed) ctx.restore();

    if (this.settings.glow > 0.02 && !isPaper && !transparentBg && this.canvas) {
      this.glowCtx.clearRect(0, 0, this.glowCanvas.width, this.glowCanvas.height);
      this.glowCtx.drawImage(this.canvas, 0, 0, this.glowCanvas.width, this.glowCanvas.height);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.globalAlpha = this.settings.glow * 0.45;
      ctx.filter = "blur(3px)";
      ctx.drawImage(this.glowCanvas, 0, 0, vw, vh);
      ctx.restore();
    }
  }

  pause(): void {
    this.paused = true;
  }

  resume(): void {
    this.paused = false;
  }

  async captureFrame(scale = 1, transparent = false): Promise<Blob> {
    if (!this.canvas) throw new Error("Renderer not initialized");
    const vw = (this.canvas.clientWidth || window.innerWidth) * scale;
    const vh = (this.canvas.clientHeight || window.innerHeight) * scale;
    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = Math.max(1, Math.floor(vw));
    exportCanvas.height = Math.max(1, Math.floor(vh));
    const ectx = exportCanvas.getContext("2d")!;
    ectx.scale(scale, scale);
    this.drawGrid(
      ectx,
      this.canvas.clientWidth || window.innerWidth,
      this.canvas.clientHeight || window.innerHeight,
      performance.now(),
      transparent
    );
    return new Promise<Blob>((resolve, reject) => {
      exportCanvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("PNG export failed"));
      }, "image/png");
    });
  }

  destroy(): void {
    this.cleanupMedia();
    this.shockwaves.clear();
    this.grid = null;
  }
}
