import type {
  ASCIICell,
  ASCIIGrid,
  PortraitAnimationState,
  RenderSettings,
  RevealCategory,
  RevealId,
  Shockwave
} from "@living-ascii/shared-types";

export interface RevealDefinition {
  id: RevealId;
  name: string;
  category: RevealCategory;
  defaultDuration: number;
}

export const REVEAL_REGISTRY: RevealDefinition[] = [
  { id: "roseBloom", name: "Rose Bloom", category: "romantic", defaultDuration: 3200 },
  { id: "starlightHeart", name: "Heartbeat Starlight", category: "romantic", defaultDuration: 3200 },
  { id: "petalDrift", name: "Falling Petals", category: "romantic", defaultDuration: 3200 },
  { id: "romanticEmbers", name: "Romantic Embers", category: "romantic", defaultDuration: 3200 },
  { id: "fadeIn", name: "Fade In", category: "cinematic", defaultDuration: 2400 },
  { id: "fadeOut", name: "Fade Out", category: "cinematic", defaultDuration: 2200 },
  { id: "fadeLoop", name: "Fade In & Out Loop", category: "cinematic", defaultDuration: 7000 },
  { id: "auroraCurtain", name: "Aurora Curtain", category: "cinematic", defaultDuration: 3000 },
  { id: "goldenHour", name: "Golden Hour", category: "cinematic", defaultDuration: 3000 },
  { id: "vortexSpiral", name: "Vortex Spiral", category: "digital", defaultDuration: 3000 },
  { id: "pixelateResolve", name: "Pixelate Resolve", category: "digital", defaultDuration: 2600 },
  { id: "cinematic", name: "Cinematic Decode", category: "cinematic", defaultDuration: 3200 },
  { id: "iris", name: "Iris Pulse", category: "cinematic", defaultDuration: 2800 },
  { id: "scanline", name: "Laser Scan", category: "digital", defaultDuration: 2800 },
  { id: "cascade", name: "Matrix Cascade", category: "digital", defaultDuration: 3000 },
  { id: "assemble", name: "Starlight Assemble", category: "cinematic", defaultDuration: 3000 }
];

const SCRAMBLE = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!@#$%^&*+=?";
const ROMANTIC_GLYPHS = "♡✧✿·*.:";

export class ShockwavePool {
  private pool: Shockwave[];

  constructor(maxSize = 12) {
    this.pool = Array.from({ length: maxSize }, () => ({
      x: 0,
      y: 0,
      startTime: 0,
      active: false
    }));
  }

  spawn(x: number, y: number, now: number): void {
    const free = this.pool.find((s) => !s.active) ?? this.pool[0]!;
    free.x = x;
    free.y = y;
    free.startTime = now;
    free.active = true;
  }

  getActive(now: number, maxAgeMs = 1600): Shockwave[] {
    for (const sw of this.pool) {
      if (sw.active && now - sw.startTime >= maxAgeMs) {
        sw.active = false;
      }
    }
    return this.pool.filter((s) => s.active);
  }

  clear(): void {
    for (const sw of this.pool) sw.active = false;
  }
}

export class BlinkController {
  private nextAt: number;
  private start = 0;
  private duration = 220;
  private active = false;
  private doublePending = false;

  constructor(now = 0) {
    this.nextAt = now + 2400;
  }

  update(now: number, enabled: boolean): number {
    if (!enabled) return 0;
    if (!this.active && now >= this.nextAt) {
      this.active = true;
      this.start = now;
      this.duration = 210 + (now % 50);
    }
    if (!this.active) return 0;

    const u = (now - this.start) / this.duration;
    if (u >= 1) {
      this.active = false;
      if (!this.doublePending && ((Math.floor(now) % 5) === 0)) {
        this.doublePending = true;
        this.nextAt = now + 110;
      } else {
        this.doublePending = false;
        this.nextAt = now + 2600 + ((Math.floor(now * 7) % 2400));
      }
      return 0;
    }
    if (u < 0.35) {
      const p = u / 0.35;
      return p * p;
    }
    const p = (u - 0.35) / 0.65;
    return Math.pow(1 - p, 2.2);
  }
}

export interface CellTransform {
  visible: boolean;
  px: number;
  py: number;
  ch: string;
  alpha: number;
  boost: number;
  customColor: string | null;
}

export function evaluateRevealTransform(
  cell: ASCIICell,
  grid: ASCIIGrid,
  settings: RenderSettings,
  revealElapsed: number,
  t: number,
  px: number,
  py: number
): Partial<CellTransform> & { visible: boolean } {
  const style = settings.revealId;
  const isPaper = Boolean(settings.theme.isPaper);
  const faceX = settings.rig.face.x;
  const faceY = settings.rig.face.y;
  const faceOriginX = grid.drawX + faceX * grid.drawW;
  const faceOriginY = grid.drawY + faceY * grid.drawH;

  if (style === "fadeIn") {
    const easeIn = 1 - Math.pow(1 - Math.min(1, revealElapsed), 2.4);
    return { visible: true, alpha: easeIn, boost: 1 + (1 - easeIn) * 0.4 };
  }
  if (style === "fadeOut") {
    const fo = Math.min(1, revealElapsed);
    if (fo >= 1) return { visible: false };
    const easeFo = fo * fo;
    return { visible: true, alpha: 1 - easeFo, py: py - easeFo * (14 + (cell.seed % 18)) };
  }
  if (style === "fadeLoop") {
    const cycle = (revealElapsed * (settings.revealDuration / 7000)) % 1;
    if (cycle < 0.3) {
      const p = cycle / 0.3;
      return { visible: true, alpha: 1 - Math.pow(1 - p, 2.2) };
    }
    if (cycle < 0.55) return { visible: true, alpha: 1 };
    if (cycle < 0.85) {
      const p = (cycle - 0.55) / 0.3;
      return { visible: true, alpha: Math.pow(1 - p, 2.2), py: py - p * p * 10 };
    }
    return { visible: false };
  }

  if (revealElapsed >= 1) return { visible: true };

  if (style === "roseBloom") {
    const jitter = ((cell.seed % 100) / 100) * 0.09;
    const dist = Math.hypot(cell.nx - faceX, cell.ny - faceY) * 1.32 + jitter;
    const appearAt = dist * 0.6;
    if (revealElapsed < appearAt) return { visible: false };
    const local = Math.min(1, (revealElapsed - appearAt) / 0.28);
    const settle = 1 - Math.pow(1 - local, 3);
    if (local < 0.55) {
      return {
        visible: true,
        py: py - (1 - settle) * 8,
        ch: ROMANTIC_GLYPHS[(cell.seed + Math.floor(t * 10)) % ROMANTIC_GLYPHS.length]!,
        boost: 1.5,
        customColor:
          !isPaper && settings.colorMode === "original"
            ? `rgba(255,150,185,${settle * cell.alpha * 0.92})`
            : null
      };
    }
    return { visible: true, py: py - (1 - settle) * 8, boost: 1 + (1 - local) * 0.45 };
  }

  if (style === "starlightHeart") {
    const hx = (cell.nx - faceX) * 2.1;
    const hy = -(cell.ny - faceY) * 2.1 + 0.12;
    const heartDist = Math.hypot(hx, hy - Math.pow(Math.abs(hx), 0.65) * 0.55) * 0.72;
    const beat = revealElapsed + Math.sin(revealElapsed * Math.PI * 4) * 0.03 * (1 - revealElapsed);
    const appearAt = heartDist * 0.62;
    if (beat < appearAt) return { visible: false };
    const edge = beat - appearAt;
    if (edge < 0.14) {
      return {
        visible: true,
        ch: ROMANTIC_GLYPHS[(cell.seed + Math.floor(t * 14)) % ROMANTIC_GLYPHS.length]!,
        boost: 1.7,
        customColor: !isPaper ? `rgba(255,195,175,${cell.alpha})` : null
      };
    }
    return { visible: true, boost: edge < 0.28 ? 1.3 : 1 };
  }

  if (style === "petalDrift") {
    const diag = (1 - cell.nx) * 0.45 + cell.ny * 0.55;
    const appearAt = diag * 0.58 + ((cell.seed % 100) / 100) * 0.12;
    if (revealElapsed < appearAt) return { visible: false };
    const local = Math.min(1, (revealElapsed - appearAt) / 0.34);
    const drift = 1 - Math.pow(1 - local, 3);
    return {
      visible: true,
      px: px + (1 - drift) * 22,
      py: py - (1 - drift) * 18 + Math.sin(t * 5 + cell.seed) * (1 - drift) * 4,
      ch:
        local < 0.5
          ? ROMANTIC_GLYPHS[(cell.seed + Math.floor(t * 8)) % ROMANTIC_GLYPHS.length]!
          : cell.ch,
      customColor:
        local < 0.5 && !isPaper ? `rgba(255,160,190,${drift * cell.alpha * 0.9})` : null
    };
  }

  if (style === "romanticEmbers") {
    const appearAt = (1 - cell.ny) * 0.55 + ((cell.seed % 100) / 100) * 0.18;
    if (revealElapsed < appearAt) return { visible: false };
    const local = Math.min(1, (revealElapsed - appearAt) / 0.32);
    const settle = 1 - Math.pow(1 - local, 3);
    return {
      visible: true,
      alpha: settle,
      py: py + (1 - settle) * 32,
      px: px + Math.sin(t * 4 + cell.seed) * (1 - settle) * 8,
      ch:
        local < 0.55
          ? ROMANTIC_GLYPHS[(cell.seed + Math.floor(t * 10)) % ROMANTIC_GLYPHS.length]!
          : cell.ch,
      boost: local < 0.55 ? 1.6 : 1,
      customColor:
        local < 0.55 && !isPaper ? `rgba(255,165,120,${settle * cell.alpha})` : null
    };
  }

  if (style === "auroraCurtain") {
    const waveX = cell.nx + Math.sin(cell.ny * 5 + t * 2) * 0.06;
    const appearAt = waveX * 0.65;
    if (revealElapsed < appearAt) return { visible: false };
    const local = Math.min(1, (revealElapsed - appearAt) / 0.28);
    const hueMix = 0.5 + 0.5 * Math.sin(cell.nx * 8 + t * 3);
    return {
      visible: true,
      alpha: local,
      customColor:
        local < 0.5 && !isPaper
          ? `rgba(${Math.floor(40 + hueMix * 140)},${Math.floor(235 - hueMix * 80)},220,${local * cell.alpha})`
          : null
    };
  }

  if (style === "goldenHour") {
    const appearAt = (cell.nx * 0.5 + cell.ny * 0.5) * 0.6;
    if (revealElapsed < appearAt) return { visible: false };
    const local = Math.min(1, (revealElapsed - appearAt) / 0.32);
    const alpha = 1 - Math.pow(1 - local, 2.2);
    return {
      visible: true,
      alpha,
      boost: local < 0.55 ? 1.5 : 1,
      customColor: local < 0.55 && !isPaper ? `rgba(255,200,110,${alpha * cell.alpha})` : null
    };
  }

  if (style === "vortexSpiral") {
    const dx = cell.nx - faceX;
    const dy = cell.ny - faceY;
    const dist = Math.hypot(dx, dy);
    const appearAt = (1 - Math.min(1, dist * 1.4)) * 0.55;
    if (revealElapsed < appearAt) return { visible: false };
    const local = Math.min(1, (revealElapsed - appearAt) / 0.42);
    const ease = 1 - Math.pow(1 - local, 3);
    const spin = (1 - ease) * 2.4;
    const cos = Math.cos(spin);
    const sin = Math.sin(spin);
    const rx = dx * grid.drawW;
    const ry = dy * grid.drawH;
    return {
      visible: true,
      alpha: ease,
      px: faceOriginX + (rx * cos - ry * sin) * (1 + (1 - ease) * 0.35),
      py: faceOriginY + (rx * sin + ry * cos) * (1 + (1 - ease) * 0.35)
    };
  }

  if (style === "pixelateResolve") {
    const step = Math.floor(Math.min(1, revealElapsed) * 4);
    if (step < 3) {
      const stride = 4 - step;
      if (cell.col % stride !== 0 || cell.row % stride !== 0) return { visible: false };
      return { visible: true, boost: 1.25 };
    }
    return { visible: true };
  }

  if (style === "iris") {
    const dist = Math.hypot(cell.nx - faceX, cell.ny - faceY) * 1.25;
    const ring = revealElapsed * 1.08;
    if (dist > ring) return { visible: false };
    const edge = ring - dist;
    if (edge < 0.09) {
      return {
        visible: true,
        ch: SCRAMBLE[(cell.seed + Math.floor(t * 32)) % SCRAMBLE.length]!,
        boost: 1.85,
        customColor: !isPaper ? `rgba(0,245,212,${cell.alpha})` : null
      };
    }
    return { visible: true, boost: edge < 0.18 ? 1.35 : 1 };
  }

  if (style === "scanline") {
    const scanY = revealElapsed * 1.15 - 0.05;
    if (cell.ny > scanY) return { visible: false };
    const trail = scanY - cell.ny;
    if (trail < 0.055) {
      return {
        visible: true,
        ch: SCRAMBLE[(cell.seed + Math.floor(t * 36)) % SCRAMBLE.length]!,
        boost: 1.85,
        customColor: !isPaper ? `rgba(0,245,212,${cell.alpha})` : null
      };
    }
    return { visible: true, boost: trail < 0.12 ? 1.35 : 1 };
  }

  if (style === "cascade") {
    const colDelay = ((((cell.col * 2654435761) >>> 0) % 100) / 100) * 0.42;
    const colHead = ((revealElapsed - colDelay) / 0.58) * 1.15;
    if (colHead <= 0 || cell.ny > colHead) return { visible: false };
    const trail = colHead - cell.ny;
    if (trail < 0.12) {
      return {
        visible: true,
        ch: SCRAMBLE[(cell.seed + Math.floor(t * 32)) % SCRAMBLE.length]!,
        boost: 1.7,
        customColor: !isPaper ? `rgba(40,255,130,${cell.alpha})` : null
      };
    }
    return { visible: true };
  }

  if (style === "assemble") {
    const appearAt = ((cell.seed % 1000) / 1000) * 0.68;
    if (revealElapsed < appearAt) return { visible: false };
    const local = Math.min(1, (revealElapsed - appearAt) / 0.32);
    const settle = 1 - Math.pow(1 - local, 3);
    return {
      visible: true,
      py: py - (1 - settle) * 20,
      ch: local < 0.45 ? SCRAMBLE[(cell.seed + Math.floor(t * 24)) % SCRAMBLE.length]! : cell.ch,
      boost: local < 0.45 ? 1.5 : 1
    };
  }

  // Default: cinematic decode
  const jitter = ((cell.seed % 100) / 100) * 0.08;
  const dist = Math.hypot(cell.nx - faceX, cell.ny - faceY) * 1.35 + jitter;
  const appearAt = dist * 0.62;
  if (revealElapsed < appearAt) return { visible: false };
  const local = revealElapsed - appearAt;
  if (local < 0.16) {
    return {
      visible: true,
      ch: SCRAMBLE[(cell.seed + Math.floor(t * 28)) % SCRAMBLE.length]!,
      boost: 1.65,
      customColor:
        !isPaper && settings.colorMode === "original"
          ? `rgba(0,245,212,${Math.min(1, local / 0.05) * cell.alpha * 0.85})`
          : null
    };
  }
  return { visible: true, boost: local < 0.28 ? 1.35 : 1 };
}

export function createInitialAnimationState(now = 0): PortraitAnimationState {
  return {
    timestamp: now,
    blinkPhase: 0,
    eyeTargetX: 0,
    eyeTargetY: 0,
    breathingPhase: 0,
    hairWindStrength: 1,
    cursorPosition: { x: 0.5, y: 0.5, active: false },
    spotlightStrength: 1,
    shockwaves: []
  };
}
