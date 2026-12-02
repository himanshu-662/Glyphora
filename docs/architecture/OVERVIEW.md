# Living ASCII Studio — Architecture Overview

## Monorepo Layout
- `apps/web`: Next.js 15 + React 19 + TypeScript + Tailwind CSS application shell, Studio HUD, Gift Studio, Community Gallery, and REST API routes.
- `packages/shared-types`: Core TypeScript contracts (`MediaSource`, `ASCIIRenderer`, `RenderSettings`, `PortraitRig`, `ASCIITheme`, `GiftConfig`).
- `packages/ascii-engine`: Rec.709 luminance, 4-neighbor unsharp-mask sharpening, 3x3 Sobel edge detection, flood-fill cutout, 6 character ramps, and 6 built-in themes.
- `packages/graphics-core`: `Canvas2DRenderer`, `WebGL2Renderer`, `WebGPURenderer`, and capability detection (`detectBestRendererKind`).
- `packages/facial-rig`: 3-click calibration (`buildRigFromThreeClicks`) and MediaPipe 468-landmark normalizer (`buildRigFromLandmarks`).
- `packages/animation-engine`: 16 reveal animations, `BlinkController`, and `ShockwavePool`.
- `packages/audio-engine`: Web Audio API (`AudioContext` + `AnalyserNode`) for file & microphone reactivity.
- `packages/export-engine`: PNG (1x/2x/4x), SVG, TXT/ASC, standalone HTML, `MediaRecorder` WebM/MP4, and iframe/script embeds.
- `packages/storage`: Versioned `sessionStorage` + `IndexedDB` persistence (`session:current-project`, `session:assets/*`, `user:custom-themes`).

## Privacy & Performance Guarantees
- All media processing runs locally in-browser by default.
- Rendering loop is decoupled from React state and driven by `requestAnimationFrame`.
