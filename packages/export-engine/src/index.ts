import type { ASCIIGrid, RenderSettings } from "@living-ascii/shared-types";
import { resolveCellColor } from "@living-ascii/ascii-engine";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function exportGridToPlainText(grid: ASCIIGrid): string {
  const lines: string[] = [];
  for (let r = 0; r < grid.rows; r++) {
    let line = "";
    for (let c = 0; c < grid.cols; c++) {
      const cell = grid.cells[r * grid.cols + c];
      line += cell ? cell.ch : " ";
    }
    lines.push(line.replace(/\s+$/, ""));
  }
  return lines.join("\n");
}

export function exportGridToSVG(
  grid: ASCIIGrid,
  settings: RenderSettings,
  transparentBg = false
): string {
  const width = Math.max(1, Math.round(grid.drawW));
  const height = Math.max(1, Math.round(grid.drawH));
  const fontSize = Math.round(grid.cellH * 1.02);

  const bgRect = transparentBg
    ? ""
    : `<rect width="${width}" height="${height}" fill="${escapeXml(settings.theme.background)}" />`;

  const glyphs: string[] = [];
  for (const cell of grid.cells) {
    if (!cell) continue;
    const x = ((cell.col + 0.5) * grid.cellW).toFixed(1);
    const y = ((cell.row + 0.5) * grid.cellH).toFixed(1);
    const fill = resolveCellColor(cell, settings, 1);
    glyphs.push(
      `<text x="${x}" y="${y}" fill="${escapeXml(fill)}">${escapeXml(cell.ch)}</text>`
    );
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <metadata>Living ASCII Studio · Theme: ${escapeXml(settings.theme.name)}</metadata>
  ${bgRect}
  <g font-family="ui-monospace, Menlo, Consolas, monospace" font-weight="600" font-size="${fontSize}" text-anchor="middle" dominant-baseline="central">
    ${glyphs.join("\n    ")}
  </g>
</svg>`;
}

export function exportGridToStandaloneHTML(
  grid: ASCIIGrid,
  settings: RenderSettings,
  title = "Living ASCII Portrait",
  dedication = ""
): string {
  const svg = exportGridToSVG(grid, settings, false);
  const safeTitle = escapeXml(title);
  const safeDedication = escapeXml(dedication);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 20px;
      padding: 24px;
      background: ${escapeXml(settings.theme.background)};
      color: ${escapeXml(settings.theme.foreground)};
      font-family: ui-monospace, Menlo, Consolas, monospace;
      animation: fadeIn 1.8s ease-out forwards;
    }
    @keyframes fadeIn { from { opacity: 0; transform: scale(1.04); } to { opacity: 1; transform: scale(1); } }
    svg { max-width: 92vw; max-height: 80vh; height: auto; filter: drop-shadow(0 0 18px ${escapeXml(settings.theme.glow)}44); }
    .dedication { max-width: 560px; text-align: center; font-size: 14px; line-height: 1.6; opacity: 0.88; }
  </style>
</head>
<body>
  ${svg}
  ${safeDedication ? `<p class="dedication">${safeDedication}</p>` : ""}
</body>
</html>`;
}

export function detectSupportedVideoMimeType(): string | null {
  if (typeof MediaRecorder === "undefined") return null;
  const candidates = [
    "video/mp4;codecs=avc1.42E01E",
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm"
  ];
  for (const mime of candidates) {
    if (MediaRecorder.isTypeSupported(mime)) return mime;
  }
  return null;
}

export async function recordCanvasVideo(
  canvas: HTMLCanvasElement,
  durationMs = 4000,
  fps = 30
): Promise<{ blob: Blob; mimeType: string }> {
  const mimeType = detectSupportedVideoMimeType();
  if (!mimeType) {
    throw new Error("No supported MediaRecorder video codec found in this browser.");
  }

  const stream = canvas.captureStream(fps);
  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 6_000_000 });
  const chunks: BlobPart[] = [];

  return new Promise((resolve, reject) => {
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };
    recorder.onerror = () => reject(new Error("Video recording failed."));
    recorder.onstop = () => {
      resolve({ blob: new Blob(chunks, { type: mimeType }), mimeType });
    };
    recorder.start();
    setTimeout(() => {
      if (recorder.state !== "inactive") recorder.stop();
    }, durationMs);
  });
}

export function buildEmbedSnippets(
  originUrl: string,
  options: { width?: string; height?: string; theme?: string; autoplay?: boolean } = {}
): { iframe: string; script: string } {
  const width = options.width || "100%";
  const height = options.height || "540px";
  const safeOrigin = escapeXml(originUrl);
  const iframe = `<iframe src="${safeOrigin}" width="${escapeXml(width)}" height="${escapeXml(height)}" style="border:0;border-radius:12px;overflow:hidden;" loading="lazy" allow="camera; microphone" sandbox="allow-scripts allow-same-origin"></iframe>`;
  const script = `<div id="living-ascii-embed" data-src="${safeOrigin}" data-height="${escapeXml(height)}"></div>\n<script src="${safeOrigin.replace(/\/$/, "")}/embed.js" defer></script>`;
  return { iframe, script };
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
