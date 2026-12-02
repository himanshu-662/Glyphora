# Glyphora

**Glyph + Aura** — *A world where characters become living art.*

Glyphora is a full-stack, privacy-first creative studio that transforms static photographs, animated GIFs, videos, and live webcam feeds into interactive, blinking, cursor-tracking ASCII portraits at 60 FPS.

---

## Core Capabilities

### 1. Real-Time Graphics & Mapping Engine (`packages/ascii-engine`, `packages/graphics-core`)
- **Multi-Renderer Pipeline:** WebGPU capability detection, WebGL2 acceleration, and Canvas 2D fallback (`ASCIIRenderer` interface).
- **Perceptual Mapping:** Rec. 709 luminance (`0.2126R + 0.7152G + 0.0722B`), 3×3 Sobel edge detection, gamma/contrast controls, and 4-neighbor unsharp-mask sharpening.
- **Character Libraries:** `ASCII (Rich)`, `Minimal`, `Braille`, `Block Elements`, `Romantic`, `Unicode Geometric`, `Custom Characters`, and **Words & Phrases (Text Flow)**.
- **Background Cutout:** Border flood-fill segmentation with configurable tolerance and edge feathering.

### 2. Living Portrait Rig & Animations (`packages/facial-rig`, `packages/animation-engine`)
- **Facial Rigging:** Curved eyelid blinking (single & occasional double-blinks), smooth cursor eye-tracking, chest breathing, directional hair wind, cursor spotlight, pointer repulsion, and pooled click shockwaves.
- **Calibration:** 3-click manual calibration (`Left Eye → Right Eye → Chin`), MediaPipe 468-landmark normalizer, and interactive **Rig Overlay** with draggable canvas handles.
- **16 Reveal Animations:** `Rose Bloom`, `Heartbeat Starlight`, `Falling Petals`, `Romantic Embers`, `Fade In`, `Fade Out`, `Fade In & Out Loop`, `Aurora Curtain`, `Golden Hour`, `Vortex Spiral`, `Pixelate Resolve`, `Cinematic Decode`, `Iris Pulse`, `Laser Scan`, `Matrix Cascade`, and `Starlight Assemble`.
- **5 Shader Modes:** `Living Portrait`, `Matrix Rain`, `Cyber Glitch`, `Wave Pulse`, and `Audio-Reactive` (Web Audio API `AudioContext` + `AnalyserNode` for audio files and microphone input).

### 3. Exports, Persistence & Gift Studio (`packages/export-engine`, `packages/storage`)
- **Exports:** `PNG` (`1x`, `2x`, `4x` + transparent), lossless `SVG`, `.txt` / `.asc`, self-contained offline `HTML`, `MediaRecorder` `WebM/MP4` video recording, and sandboxed `iframe` / `<script>` embeds.
- **Client Persistence:** Versioned `sessionStorage` + `IndexedDB` asset persistence across reloads without overwriting built-in samples.
- **Gift Studio:** Create shareable `/gift/[token]` pages with custom dedications, optional password protection, and expiration.

---

## Monorepo Architecture

```text
Glyphora/
├── frontend/                # Next.js 15 + React 19 + Tailwind + Zustand Frontend & Serverless APIs
│   └── public/              # Brand icons (/brand/*) & 6 curated studio samples (/demos/*)
├── backend/                 # Standalone Node/TypeScript API server (port 4000) & Prisma schema
│   ├── prisma/              # PostgreSQL schema (User, Project, ProjectAsset, SharedExperience, GalleryItem, Subscription)
│   └── src/                 # REST endpoints (/api/health, /api/projects, /api/shares, /api/gallery, /api/billing/checkout)
├── packages/
│   ├── shared-types/        # Core TypeScript contracts
│   ├── ascii-engine/        # Luminance, Sobel, unsharp mask, ramps & themes
│   ├── graphics-core/       # Canvas 2D, WebGL2 & WebGPU renderers
│   ├── facial-rig/          # 3-click calibration & landmark normalizer
│   ├── animation-engine/    # 16 reveals, BlinkController & ShockwavePool
│   ├── audio-engine/        # Web Audio API analyzer
│   ├── export-engine/       # PNG, SVG, TXT, HTML, Video & Embed generators
│   └── storage/             # IndexedDB + sessionStorage persistence
├── brand/                   # Master SVG symbol & concept exploration
├── tests/unit/              # Vitest unit & integration suite
└── vercel.json              # Vercel monorepo deployment configuration
```

---

## Local Development

### Prerequisites
- Node.js `>= 20` (tested on `v23.7.0`)
- npm `>= 10`

### Setup & Run
```bash
npm install
npm test
npm run typecheck
npm run dev
```
- **Frontend:** `http://localhost:3000`
- **Standalone Backend API (`backend/`):**
  ```bash
  npm run dev:backend
  ```
  Runs on `http://localhost:4000` (`GET /api/health`, `GET/POST /api/projects`, `POST /api/shares`, `GET/DELETE /api/shares/:token`, `GET /api/gallery`, `GET/POST /api/billing/checkout`).

### Environment Variables
Copy `.env.example` to `.env`:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/glyphora?schema=public"
STRIPE_SECRET_KEY=""
NEXTAUTH_SECRET=""
```

---

## Deployment (Vercel)

The repository includes [`vercel.json`](./vercel.json) pre-configured for the Next.js app (`frontend/`):
```bash
npx vercel --prod
```
Or connect `https://github.com/himanshu-662/Glyphora` in the Vercel dashboard (Framework Preset: **Next.js**, Root Directory: `.`).
