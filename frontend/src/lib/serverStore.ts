import crypto from "crypto";
import type { GiftConfig } from "@living-ascii/shared-types";
import type { SubscriptionTier, UserRole } from "@living-ascii/auth";

export interface StoredUser {
  id: string;
  email: string;
  displayName: string;
  passwordHash: string;
  role: UserRole;
  subscriptionTier: SubscriptionTier;
  failedLoginAttempts: number;
  lockedUntil?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StoredSession {
  id: string;
  userId: string;
  refreshTokenHash: string;
  userAgent?: string;
  ipAddress?: string;
  expiresAt: string;
  revokedAt?: string;
  createdAt: string;
  lastUsedAt: string;
}

export interface StoredAuditLog {
  id: string;
  userId?: string;
  action: string;
  target?: string;
  ipAddress?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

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
  ownerUserId?: string;
  tokenHash: string;
  passwordHash?: string;
  revokedAt?: string;
  snapshotSvg?: string;
}

export interface StoredGalleryItem {
  id: string;
  userId?: string;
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
    users: Map<string, StoredUser>;
    usersByEmail: Map<string, string>;
    sessions: Map<string, StoredSession>;
    sessionsByRefreshHash: Map<string, string>;
    auditLogs: StoredAuditLog[];
    projects: Map<string, StoredProject>;
    shares: Map<string, StoredShare>;
    gallery: StoredGalleryItem[];
  };
};

if (!g.__LAS_DB__) {
  g.__LAS_DB__ = {
    users: new Map(),
    usersByEmail: new Map(),
    sessions: new Map(),
    sessionsByRefreshHash: new Map(),
    auditLogs: [],
    projects: new Map(),
    shares: new Map(),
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

export function recordAuditLog(entry: Omit<StoredAuditLog, "id" | "createdAt">): void {
  memoryStore.auditLogs.unshift({
    id: `aud_${crypto.randomUUID()}`,
    ...entry,
    createdAt: new Date().toISOString()
  });
  if (memoryStore.auditLogs.length > 500) {
    memoryStore.auditLogs.length = 500;
  }
}
