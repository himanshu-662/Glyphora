import { describe, expect, it } from "vitest";
import {
  applyUnsharpMask,
  buildASCIIGridFromRGBA,
  computeGridLayout,
  computeLuminance,
  computeSobelEdges,
  createDefaultSettings,
  floodFillBackground
} from "@living-ascii/ascii-engine";
import { buildRigFromThreeClicks } from "@living-ascii/facial-rig";
import {
  BlinkController,
  REVEAL_REGISTRY,
  ShockwavePool
} from "@living-ascii/animation-engine";
import {
  buildEmbedSnippets,
  exportGridToPlainText,
  exportGridToSVG,
  exportGridToStandaloneHTML
} from "@living-ascii/export-engine";

describe("ascii-engine", () => {
  it("computes Rec.709 luminance accurately", () => {
    expect(computeLuminance(255, 255, 255)).toBeCloseTo(1, 5);
    expect(computeLuminance(0, 0, 0)).toBe(0);
    expect(computeLuminance(255, 0, 0)).toBeCloseTo(0.2126, 4);
  });

  it("applies 4-neighbor unsharp mask and Sobel edges", () => {
    const lum = new Float32Array([
      0.1, 0.1, 0.1,
      0.1, 0.9, 0.1,
      0.1, 0.1, 0.1
    ]);
    const sharp = applyUnsharpMask(lum, 3, 3, 1);
    expect(sharp[4]).toBeGreaterThanOrEqual(0.9);
    const edges = computeSobelEdges(lum, 3, 3);
    expect(edges.length).toBe(9);
  });

  it("flood-fills white studio borders without erasing dark subject", () => {
    const rgba = new Uint8ClampedArray([
      255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255,
      255, 255, 255, 255,  20,  20,  20, 255, 255, 255, 255, 255,
      255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255
    ]);
    const bg = floodFillBackground(rgba, 3, 3, 0.86);
    expect(bg[0]).toBe(1);
    expect(bg[4]).toBe(0);
  });

  it("builds ASCIIGrid and exports SVG, TXT, and standalone HTML", () => {
    const settings = createDefaultSettings();
    const layout = computeGridLayout(100, 100, 800, 600, 10);
    const rgba = new Uint8ClampedArray(layout.cols * layout.rows * 4);
    for (let i = 0; i < rgba.length; i += 4) {
      rgba[i] = 120;
      rgba[i + 1] = 80;
      rgba[i + 2] = 160;
      rgba[i + 3] = 255;
    }
    const grid = buildASCIIGridFromRGBA(rgba, layout, settings);
    expect(grid.cells.some((c) => c !== null)).toBe(true);

    const txt = exportGridToPlainText(grid);
    expect(txt.length).toBeGreaterThan(10);

    const svg = exportGridToSVG(grid, settings);
    expect(svg).toContain("<svg");
    expect(svg).toContain("</svg>");

    const html = exportGridToStandaloneHTML(grid, settings, "Test <Portrait>", "Hello & Welcome");
    expect(html).toContain("Test &lt;Portrait&gt;");
    expect(html).toContain("Hello &amp; Welcome");

    const embed = buildEmbedSnippets("https://studio.example.com");
    expect(embed.iframe).toContain("sandbox=");
  });
});

describe("facial-rig & animation-engine", () => {
  it("computes normalized rig from 3 calibration clicks", () => {
    const rig = buildRigFromThreeClicks(
      { x: 0.4, y: 0.35 },
      { x: 0.6, y: 0.35 },
      { x: 0.5, y: 0.55 }
    );
    expect(rig.face.x).toBeCloseTo(0.5, 4);
    expect(rig.eyes[0].w).toBeGreaterThan(0.04);
    expect(rig.source).toBe("manual-3click");
  });

  it("provides all 16 reveal animations, blink curve, and shockwave pool", () => {
    expect(REVEAL_REGISTRY.length).toBe(16);
    const blink = new BlinkController(0);
    expect(blink.update(100, true)).toBe(0);
    blink.update(2500, true); // triggers blink start
    expect(blink.update(2580, true)).toBeGreaterThan(0);

    const pool = new ShockwavePool(4);
    pool.spawn(100, 200, 1000);
    expect(pool.getActive(1100).length).toBe(1);
    expect(pool.getActive(3000).length).toBe(0);
  });
});
