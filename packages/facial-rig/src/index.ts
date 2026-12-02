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
  // Standard MediaPipe FaceMesh indices:
  // Left eye outer/inner: 33, 133; upper/lower: 159, 145
  // Right eye outer/inner: 362, 263; upper/lower: 386, 374
  // Chin: 152, Forehead top: 10, Left cheek: 234, Right cheek: 454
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
