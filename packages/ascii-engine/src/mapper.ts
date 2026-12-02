import type {
  ASCIICell,
  ASCIIGrid,
  MappingSettings,
  RenderSettings
} from "@living-ascii/shared-types";
import { getActiveRampChars } from "./presets";

/**
 * Rec. 709 relative luminance in [0, 1].
 */
export function computeLuminance(r: number, g: number, b: number): number {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

/**
 * 4-neighbor unsharp-mask kernel:
 *  0 -1  0
 * -1  5 -1
 *  0 -1  0
 * Blended by `strength` in [0, 2] to avoid noise amplification.
 */
export function applyUnsharpMask(
  lumGrid: Float32Array,
  cols: number,
  rows: number,
  strength: number
): Float32Array {
  if (strength <= 0.001) return lumGrid;
  const out = new Float32Array(lumGrid.length);
  for (let y = 0; y < rows; y++) {
    const yUp = y > 0 ? y - 1 : y;
    const yDn = y < rows - 1 ? y + 1 : y;
    for (let x = 0; x < cols; x++) {
      const idx = y * cols + x;
      const xLt = x > 0 ? x - 1 : x;
      const xRt = x < cols - 1 ? x + 1 : x;
      const c = lumGrid[idx] ?? 0;
      const lap =
        5 * c -
        (lumGrid[y * cols + xLt] ?? c) -
        (lumGrid[y * cols + xRt] ?? c) -
        (lumGrid[yUp * cols + x] ?? c) -
        (lumGrid[yDn * cols + x] ?? c);
      const sharp = c + (lap - c) * strength * 0.35;
      out[idx] = Math.min(1, Math.max(0, sharp));
    }
  }
  return out;
}

/**
 * Sobel 3x3 edge magnitude normalized to [0, 1].
 */
export function computeSobelEdges(
  lumGrid: Float32Array,
  cols: number,
  rows: number
): Float32Array {
  const edges = new Float32Array(lumGrid.length);
  for (let y = 1; y < rows - 1; y++) {
    for (let x = 1; x < cols - 1; x++) {
      const tl = lumGrid[(y - 1) * cols + (x - 1)] ?? 0;
      const tc = lumGrid[(y - 1) * cols + x] ?? 0;
      const tr = lumGrid[(y - 1) * cols + (x + 1)] ?? 0;
      const ml = lumGrid[y * cols + (x - 1)] ?? 0;
      const mr = lumGrid[y * cols + (x + 1)] ?? 0;
      const bl = lumGrid[(y + 1) * cols + (x - 1)] ?? 0;
      const bc = lumGrid[(y + 1) * cols + x] ?? 0;
      const br = lumGrid[(y + 1) * cols + (x + 1)] ?? 0;

      const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
      const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
      edges[y * cols + x] = Math.min(1, Math.hypot(gx, gy) * 0.5);
    }
  }
  return edges;
}

/**
 * Flood-fill background cutout starting from image borders.
 */
export function floodFillBackground(
  rgba: Uint8ClampedArray,
  cols: number,
  rows: number,
  tolerance: number
): Uint8Array {
  const bg = new Uint8Array(cols * rows);
  const queue: number[] = [];

  const isBackground = (idx: number): boolean => {
    const p = idx * 4;
    const a = rgba[p + 3] ?? 0;
    if (a < 28) return true;
    const lum = computeLuminance(rgba[p] ?? 0, rgba[p + 1] ?? 0, rgba[p + 2] ?? 0);
    return lum > tolerance;
  };

  for (let x = 0; x < cols; x++) {
    if (isBackground(x)) {
      bg[x] = 1;
      queue.push(x);
    }
    const b = (rows - 1) * cols + x;
    if (!bg[b] && isBackground(b)) {
      bg[b] = 1;
      queue.push(b);
    }
  }
  for (let y = 0; y < rows; y++) {
    const l = y * cols;
    if (!bg[l] && isBackground(l)) {
      bg[l] = 1;
      queue.push(l);
    }
    const r = y * cols + (cols - 1);
    if (!bg[r] && isBackground(r)) {
      bg[r] = 1;
      queue.push(r);
    }
  }

  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++]!;
    const cx = cur % cols;
    const cy = (cur - cx) / cols;
    const nbs = [
      cx > 0 ? cur - 1 : -1,
      cx < cols - 1 ? cur + 1 : -1,
      cy > 0 ? cur - cols : -1,
      cy < rows - 1 ? cur + cols : -1
    ];
    for (const n of nbs) {
      if (n >= 0 && !bg[n] && isBackground(n)) {
        bg[n] = 1;
        queue.push(n);
      }
    }
  }
  return bg;
}

export function mapIntensityToChar(
  lum: number,
  edge: number,
  mapping: MappingSettings,
  ramp: string,
  invertForPaper: boolean
): string {
  const contrasted = Math.min(1, Math.max(0, (lum - 0.5) * mapping.contrast + 0.5));
  const gammaCorrected = Math.pow(contrasted, mapping.gamma);
  const combined = Math.min(
    1,
    Math.max(
      0,
      gammaCorrected * mapping.luminanceWeight + edge * mapping.edgeWeight + mapping.shadowLift * (1 - gammaCorrected)
    )
  );
  const density = invertForPaper ? 1 - combined : Math.max(0.1, combined);
  const idx = Math.min(ramp.length - 1, Math.max(1, Math.floor(density * (ramp.length - 1))));
  return ramp[idx] ?? "#";
}

export function computeGridLayout(
  srcW: number,
  srcH: number,
  viewportW: number,
  viewportH: number,
  cellSize: number
): Omit<ASCIIGrid, "cells"> {
  const scale = Math.min((viewportW * 0.92) / srcW, (viewportH * 0.94) / srcH);
  const drawW = srcW * scale;
  const drawH = srcH * scale;
  const drawX = (viewportW - drawW) * 0.5;
  const drawY = (viewportH - drawH) * 0.5;
  const cellH = Math.max(4, Math.min(18, cellSize));
  const cellW = cellH * 0.62;
  const cols = Math.max(12, Math.floor(drawW / cellW));
  const rows = Math.max(12, Math.floor(drawH / cellH));
  return { cols, rows, cellW, cellH, drawX, drawY, drawW, drawH };
}

export function buildASCIIGridFromRGBA(
  rgba: Uint8ClampedArray,
  layout: Omit<ASCIIGrid, "cells">,
  settings: RenderSettings
): ASCIIGrid {
  const { cols, rows } = layout;
  const total = cols * rows;
  const rawLum = new Float32Array(total);

  for (let i = 0; i < total; i++) {
    const p = i * 4;
    rawLum[i] = computeLuminance(rgba[p] ?? 0, rgba[p + 1] ?? 0, rgba[p + 2] ?? 0);
  }

  const sharpLum = applyUnsharpMask(rawLum, cols, rows, settings.mapping.sharpening);
  const edges = computeSobelEdges(sharpLum, cols, rows);
  const bgMask = settings.cutoutEnabled
    ? floodFillBackground(rgba, cols, rows, settings.cutoutTolerance)
    : null;

  const ramp = getActiveRampChars(settings);
  const usePhrase = settings.rampId === "phrase" && settings.phraseText.trim().length > 0;
  const phrase = usePhrase ? settings.phraseText : "";
  let phraseCursor = 0;
  const invert = Boolean(settings.theme.isPaper);
  const face = settings.rig.face;
  const cells: (ASCIICell | null)[] = new Array(total);

  for (let y = 0; y < rows; y++) {
    const ny = (y + 0.5) / rows;
    for (let x = 0; x < cols; x++) {
      const idx = y * cols + x;
      const p = idx * 4;
      const r = rgba[p] ?? 0;
      const g = rgba[p + 1] ?? 0;
      const b = rgba[p + 2] ?? 0;
      const a = (rgba[p + 3] ?? 0) / 255;

      if (a < 0.08 || (bgMask && bgMask[idx])) {
        cells[idx] = null;
        continue;
      }

      const nx = (x + 0.5) / cols;
      const lumRaw = rawLum[idx] ?? 0;
      const lumSharp = sharpLum[idx] ?? lumRaw;
      const edge = edges[idx] ?? 0;

      const edgeDist = Math.min(nx, 1 - nx, ny, 1 - ny);
      const feather = Math.max(0.01, settings.cutoutFeather);
      const alpha = Math.min(1, edgeDist / feather) * a;

      const dxFace = (nx - face.x) / Math.max(0.05, face.w);
      const dyFace = (ny - face.y) / Math.max(0.05, face.h);
      const inFace = dxFace * dxFace + dyFace * dyFace <= 1.05;
      const isBody = ny > face.y + face.h * 0.98 && Math.abs(nx - face.x) < 0.45;
      const isHair = !inFace && !isBody && ny < face.y + face.h * 1.6 && lumRaw < 0.48;

      let eyeIndex: -1 | 0 | 1 = -1;
      let eyeRelX = 0;
      let eyeRelY = 0;
      settings.rig.eyes.forEach((eye, ei) => {
        const ex = (nx - eye.x) / Math.max(0.01, eye.w);
        const ey = (ny - eye.y) / Math.max(0.01, eye.h);
        if (ex * ex + ey * ey <= 1.0) {
          eyeIndex = ei === 0 ? 0 : 1;
          eyeRelX = ex;
          eyeRelY = ey;
        }
      });

      const ch = usePhrase
        ? (phrase[phraseCursor++ % phrase.length] ?? " ")
        : mapIntensityToChar(lumSharp, edge, settings.mapping, ramp, invert);

      cells[idx] = {
        col: x,
        row: y,
        nx,
        ny,
        r,
        g,
        b,
        lum: lumRaw,
        edge,
        alpha,
        ch,
        isHair,
        isBody,
        eyeIndex,
        eyeRelX,
        eyeRelY,
        seed: ((x * 73856093) ^ (y * 19349663)) & 0xffff
      };
    }
  }

  return { ...layout, cells };
}

export function resolveCellColor(
  cell: ASCIICell,
  settings: RenderSettings,
  boost = 1
): string {
  const { theme, colorMode } = settings;
  if (theme.isPaper) {
    const v = Math.max(15, Math.floor(cell.lum * 90));
    return `rgba(${v},${v},${v},${cell.alpha})`;
  }
  if (colorMode === "grayscale") {
    const g = Math.min(255, Math.floor((cell.lum * 220 + 30) * boost));
    return `rgba(${g},${g},${g},${cell.alpha})`;
  }
  if (colorMode === "edge-only") {
    const e = Math.min(1, cell.edge * 2.2 * boost);
    return hexToRgba(theme.accent, Math.max(0.15, e) * cell.alpha);
  }
  if (theme.id !== "original" || colorMode === "monochrome" || colorMode === "duotone") {
    const factor = 0.35 + cell.lum * 0.65 * boost;
    return hexToRgba(theme.foreground, cell.alpha, factor);
  }
  const lift = cell.lum < 0.18 ? 28 : 10;
  const r = Math.min(255, Math.floor(cell.r * (0.9 + 0.3 * boost) + lift));
  const g = Math.min(255, Math.floor(cell.g * (0.9 + 0.3 * boost) + lift));
  const b = Math.min(255, Math.floor(cell.b * (0.9 + 0.3 * boost) + lift));
  return `rgba(${r},${g},${b},${cell.alpha})`;
}

export function hexToRgba(hex: string, alpha: number, scale = 1): string {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0");
  const n = parseInt(full, 16);
  const r = Math.min(255, Math.floor(((n >> 16) & 255) * scale));
  const g = Math.min(255, Math.floor(((n >> 8) & 255) * scale));
  const b = Math.min(255, Math.floor((n & 255) * scale));
  return `rgba(${r},${g},${b},${Math.min(1, Math.max(0, alpha))})`;
}
