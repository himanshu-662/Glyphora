# Glyphora

Full-stack, privacy-first **Glyphora** (*Glyph + Aura*) platform built with Next.js 15, React 19, TypeScript, Tailwind CSS, Zustand, and a modular graphics/animation engine.

## Quick Start

```bash
npm install
npm run test
npm run typecheck
npm run dev
```

Open `http://localhost:3000`.

## Architecture
- `apps/web`: Next.js App Router, Studio Stage & HUD, Gift Recipient experience (`/gift/[token]`), Prisma schema, and REST API routes (`/api/projects`, `/api/shares`, `/api/gallery`, `/api/billing/checkout`, `/api/health`).
- `packages/*`: Independent `ascii-engine`, `graphics-core` (Canvas 2D / WebGL2 / WebGPU), `facial-rig`, `animation-engine` (16 reveals + blinking/shockwaves), `audio-engine` (Web Audio API), `export-engine` (PNG 1x/2x/4x, SVG, TXT/ASC, HTML, Video, Embed), `storage` (IndexedDB + sessionStorage), and `shared-types`.
