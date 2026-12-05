import type { NormalizedEllipse, PortraitRig } from "@living-ascii/shared-types";

export interface CalibrationPoint {
  x: number;
  y: number;
}

/**
 * Computes a normalized PortraitRig from 3 manual clicks:
 * [0] Left Eye center, [1] Right Eye center, [2] Chin bottom.
 */
export function buildRigFromThreeClicks(
  leftEye: CalibrationPoint,
  rightEye: CalibrationPoint,
  chin: CalibrationPoint,
  wind = { x: 1, y: -0.2 }
): PortraitRig {
  const eyeDist = Math.max(0.06, Math.hypot(rightEye.x - leftEye.x, rightEye.y - leftEye.y));
  const eyeW = eyeDist * 0.28;
  const eyeH = eyeDist * 0.16;

  const cx = (leftEye.x + rightEye.x) * 0.5;
  const eyeMidY = (leftEye.y + rightEye.y) * 0.5;
  const cy = (eyeMidY + chin.y) * 0.5;
  const faceW = eyeDist * 1.15;
  const faceH = Math.max(0.12, Math.abs(chin.y - cy) * 1.35);

  const e0: NormalizedEllipse = { x: leftEye.x, y: leftEye.y, w: eyeW, h: eyeH };
  const e1: NormalizedEllipse = { x: rightEye.x, y: rightEye.y, w: eyeW, h: eyeH };

  return {
    eyes: [e0, e1],
    face: { x: cx, y: cy, w: faceW, h: faceH },
    wind,
    source: "manual-3click",
    confidence: 1
  };
}

/**
 * Heuristic / landmark-normalized rig builder from a set of normalized 2D points
 * (compatible with MediaPipe FaceLandmarker 468/478 point arrays when available).
 */
export function buildRigFromLandmarks(
  landmarks: Array<{ x: number; y: number }>,
  wind = { x: 1, y: -0.2 }
): PortraitRig | null {
  if (landmarks.length < 400) return null;
  const lOut = landmarks[33];
  const lIn = landmarks[133];
  const lUp = landmarks[159];
  const lDn = landmarks[145];
  const rOut = landmarks[263];
  const rIn = landmarks[362];
  const rUp = landmarks[386];
  const rDn = landmarks[374];
  const chin = landmarks[152];
  const top = landmarks[10];
  const lCheek = landmarks[234];
  const rCheek = landmarks[454];

  if (!lOut || !lIn || !lUp || !lDn || !rOut || !rIn || !rUp || !rDn || !chin || !top || !lCheek || !rCheek) {
    return null;
  }

  const eye0: NormalizedEllipse = {
    x: (lOut.x + lIn.x) * 0.5,
    y: (lUp.y + lDn.y) * 0.5,
    w: Math.max(0.02, Math.abs(lIn.x - lOut.x) * 0.68),
    h: Math.max(0.014, Math.abs(lDn.y - lUp.y) * 1.45)
  };
  const eye1: NormalizedEllipse = {
    x: (rOut.x + rIn.x) * 0.5,
    y: (rUp.y + rDn.y) * 0.5,
    w: Math.max(0.02, Math.abs(rOut.x - rIn.x) * 0.68),
    h: Math.max(0.014, Math.abs(rDn.y - rUp.y) * 1.45)
  };

  const face: NormalizedEllipse = {
    x: (lCheek.x + rCheek.x) * 0.5,
    y: (top.y + chin.y) * 0.5,
    w: Math.max(0.08, Math.abs(rCheek.x - lCheek.x) * 0.56),
    h: Math.max(0.12, Math.abs(chin.y - top.y) * 0.58)
  };

  return {
    eyes: [eye0, eye1],
    face,
    wind,
    source: "mediapipe",
    confidence: 0.95
  };
}

/**
 * Pure-JS automatic eye & face detector for uploaded portraits.
 * Samples an 80x80 offscreen buffer, locates the face skin centroid,
 * and finds the symmetric dark-iris eye pair in the upper face band.
 */
export async function autoDetectPortraitRig(
  source: HTMLImageElement | HTMLCanvasElement
): Promise<PortraitRig | null> {
  const srcW = source instanceof HTMLImageElement ? source.naturalWidth || source.width : source.width;
  const srcH = source instanceof HTMLImageElement ? source.naturalHeight || source.height : source.height;
  if (!srcW || !srcH) return null;

  // 1. Try native browser FaceDetector if available
  const win = typeof window !== "undefined" ? (window as unknown as {
    FaceDetector?: new (opts?: { fastMode?: boolean; maxDetectedFaces?: number }) => {
      detect: (img: CanvasImageSource) => Promise<
        Array<{
          boundingBox: { x: number; y: number; width: number; height: number };
          landmarks?: Array<{ type: string; locations: Array<{ x: number; y: number }> }>;
        }>
      >;
    };
  }) : null;

  if (win?.FaceDetector) {
    try {
      const detector = new win.FaceDetector({ fastMode: true, maxDetectedFaces: 1 });
      const faces = await detector.detect(source);
      const f = faces[0];
      if (f) {
        const bx = f.boundingBox.x / srcW;
        const by = f.boundingBox.y / srcH;
        const bw = f.boundingBox.width / srcW;
        const bh = f.boundingBox.height / srcH;
        const eyeLandmarks = (f.landmarks || [])
          .filter((l) => l.type === "eye" && l.locations[0])
          .map((l) => ({ x: l.locations[0]!.x / srcW, y: l.locations[0]!.y / srcH }))
          .sort((a, b) => a.x - b.x);

        const leftEye = eyeLandmarks[0] ?? { x: bx + bw * 0.34, y: by + bh * 0.38 };
        const rightEye = eyeLandmarks[1] ?? { x: bx + bw * 0.66, y: by + bh * 0.38 };
        const eyeDist = Math.max(0.05, Math.hypot(rightEye.x - leftEye.x, rightEye.y - leftEye.y));

        return {
          eyes: [
            { x: leftEye.x, y: leftEye.y, w: eyeDist * 0.28, h: eyeDist * 0.16 },
            { x: rightEye.x, y: rightEye.y, w: eyeDist * 0.28, h: eyeDist * 0.16 }
          ],
          face: {
            x: bx + bw * 0.5,
            y: by + bh * 0.5,
            w: bw * 0.52,
            h: bh * 0.58
          },
          wind: { x: 1.0, y: -0.2 },
          source: "auto-detected",
          confidence: 0.9
        };
      }
    } catch {
      // Fall through to pure-JS heuristic detector
    }
  }

  // 2. Pure-JS skin + symmetric dark-iris heuristic (works in all browsers)
  const W = 80;
  const H = 80;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(source, 0, 0, W, H);
  const data = ctx.getImageData(0, 0, W, H).data;

  // Estimate skin-like region in upper 70% of image
  let skinSumX = 0;
  let skinSumY = 0;
  let skinCount = 0;
  let minSkinX = W;
  let maxSkinX = 0;
  let minSkinY = H;
  let maxSkinY = 0;

  const lum = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const idx = y * W + x;
      const p = idx * 4;
      const r = data[p] ?? 0;
      const g = data[p + 1] ?? 0;
      const b = data[p + 2] ?? 0;
      const a = data[p + 3] ?? 0;
      lum[idx] = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

      if (a > 128 && y < H * 0.72 && x > W * 0.15 && x < W * 0.85) {
        // Broad skin / warm-midtone face heuristic (also catches grayscale midtones)
        const isWarmSkin = r > 65 && r >= g * 0.95 && g >= b * 0.85 && lum[idx]! > 0.22 && lum[idx]! < 0.84;
        if (isWarmSkin) {
          skinSumX += x;
          skinSumY += y;
          skinCount++;
          if (x < minSkinX) minSkinX = x;
          if (x > maxSkinX) maxSkinX = x;
          if (y < minSkinY) minSkinY = y;
          if (y > maxSkinY) maxSkinY = y;
        }
      }
    }
  }

  const faceCx = skinCount > 30 ? skinSumX / skinCount / W : 0.5;
  const faceCy = skinCount > 30 ? skinSumY / skinCount / H : 0.4;
  const faceW = skinCount > 30 ? Math.min(0.28, Math.max(0.11, ((maxSkinX - minSkinX) / W) * 0.45)) : 0.15;
  const faceH = skinCount > 30 ? Math.min(0.32, Math.max(0.14, ((maxSkinY - minSkinY) / H) * 0.48)) : 0.19;

  // Search for darkest high-contrast eye-pair in upper face band
  const searchTop = Math.max(4, Math.floor((faceCy - faceH * 0.55) * H));
  const searchBot = Math.min(H - 4, Math.floor((faceCy + faceH * 0.08) * H));
  const midX = Math.floor(faceCx * W);
  const spanX = Math.max(6, Math.floor(faceW * 0.85 * W));

  const findDarkest = (xStart: number, xEnd: number) => {
    let bestScore = -Infinity;
    let bestX = (xStart + xEnd) * 0.5;
    let bestY = (searchTop + searchBot) * 0.5;
    for (let y = searchTop; y <= searchBot; y++) {
      for (let x = Math.max(2, xStart); x <= Math.min(W - 3, xEnd); x++) {
        const cLum = lum[y * W + x] ?? 0.5;
        // Local contrast: dark center surrounded by brighter skin/sclera
        const surround =
          ((lum[(y - 2) * W + x] ?? cLum) +
            (lum[(y + 2) * W + x] ?? cLum) +
            (lum[y * W + (x - 2)] ?? cLum) +
            (lum[y * W + (x + 2)] ?? cLum)) *
          0.25;
        const score = (1 - cLum) * 0.65 + (surround - cLum) * 0.85;
        if (score > bestScore) {
          bestScore = score;
          bestX = x;
          bestY = y;
        }
      }
    }
    return { x: (bestX + 0.5) / W, y: (bestY + 0.5) / H };
  };

  const left = findDarkest(midX - spanX, midX - 2);
  const right = findDarkest(midX + 2, midX + spanX);

  // Enforce reasonable eye alignment if one eye was noisy
  const avgY = Math.abs(left.y - right.y) < 0.06 ? [left.y, right.y] : [(left.y + right.y) * 0.5, (left.y + right.y) * 0.5];
  const eyeDist = Math.max(0.06, Math.hypot(right.x - left.x, avgY[1]! - avgY[0]!));

  return {
    eyes: [
      { x: left.x, y: avgY[0]!, w: eyeDist * 0.28, h: eyeDist * 0.16 },
      { x: right.x, y: avgY[1]!, w: eyeDist * 0.28, h: eyeDist * 0.16 }
    ],
    face: { x: faceCx, y: faceCy, w: faceW, h: faceH },
    wind: { x: 1.0, y: -0.2 },
    source: "auto-detected",
    confidence: 0.72
  };
}
