import crypto from "crypto";
import type { GiftConfig } from "@living-ascii/shared-types";

export interface StoredProject {
  id: string;
  userId: string;
  title: string;
  description?: string;
  visibility: "private" | "public";
  configuration: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface StoredShare extends GiftConfig {
  tokenHash: string;
  passwordHash?: string;
  revokedAt?: string;
  snapshotSvg?: string;
}

export interface StoredGalleryItem {
  id: string;
  title: string;
  author: string;
  category: "romantic" | "cyber" | "portrait" | "retro";
  themeName: string;
  likes: number;
  revealId: string;
  publishedAt: string;
}

const g = globalThis as unknown as {
  __LAS_DB__?: {
    projects: Map<string, StoredProject>;
    shares: Map<string, StoredShare>;
    gallery: StoredGalleryItem[];
    subscriptionTier: "free" | "pro" | "studio";
  };
};

if (!g.__LAS_DB__) {
  g.__LAS_DB__ = {
    projects: new Map(),
    shares: new Map(),
    subscriptionTier: "free",
    gallery: [
      {
        id: "gal-1",
        title: "Rose Bloom Portrait",
        author: "Studio Demo",
        category: "romantic",
        themeName: "Original Color",
        likes: 128,
        revealId: "roseBloom",
        publishedAt: new Date().toISOString()
      },
      {
        id: "gal-2",
        title: "Cyberpunk Rain",
        author: "NeonLab",
        category: "cyber",
        themeName: "Neon Cyan",
        likes: 94,
        revealId: "auroraCurtain",
        publishedAt: new Date().toISOString()
      },
      {
        id: "gal-3",
        title: "Paper Ink Editorial",
        author: "MonoPress",
        category: "portrait",
        themeName: "Paper Ink",
        likes: 76,
        revealId: "cinematic",
        publishedAt: new Date().toISOString()
      }
    ]
  };
}

export const memoryStore = g.__LAS_DB__;

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function generateShareToken(): string {
  return crypto.randomBytes(18).toString("base64url");
}
