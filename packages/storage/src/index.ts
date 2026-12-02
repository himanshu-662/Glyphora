import type { ASCIITheme, PortraitRig, RenderSettings } from "@living-ascii/shared-types";

export const STORAGE_NAMESPACES = {
  SESSION_PROJECT: "session:current-project",
  SESSION_ASSET_META: "session:assets/meta",
  USER_PREFERENCES: "user:preferences",
  CUSTOM_THEMES: "user:custom-themes"
} as const;

const DB_NAME = "living_ascii_studio_db";
const DB_VERSION = 1;
const ASSET_STORE = "session_assets";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(ASSET_STORE)) {
        db.createObjectStore(ASSET_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB open failed"));
  });
}

export async function saveSessionAssetBlob(key: string, blob: Blob): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(ASSET_STORE, "readwrite");
      tx.objectStore(ASSET_STORE).put(blob, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Graceful degradation if quota exceeded or private browsing blocks IDB
  }
}

export async function loadSessionAssetBlob(key: string): Promise<Blob | null> {
  try {
    const db = await openDB();
    return await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(ASSET_STORE, "readonly");
      const req = tx.objectStore(ASSET_STORE).get(key);
      req.onsuccess = () => resolve((req.result as Blob | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function clearSessionStorageAll(): Promise<void> {
  try {
    sessionStorage.removeItem(STORAGE_NAMESPACES.SESSION_PROJECT);
    sessionStorage.removeItem(STORAGE_NAMESPACES.SESSION_ASSET_META);
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(ASSET_STORE, "readwrite");
      tx.objectStore(ASSET_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore cleanup errors
  }
}

export interface PersistedSessionProject {
  version: number;
  cellSize: number;
  rampId: string;
  customRamp: string;
  shaderMode: RenderSettings["shaderMode"];
  revealId: RenderSettings["revealId"];
  themeId: string;
  rig: PortraitRig;
}

export function saveSessionProject(settings: RenderSettings): void {
  try {
    const payload: PersistedSessionProject = {
      version: 1,
      cellSize: settings.cellSize,
      rampId: settings.rampId,
      customRamp: settings.customRamp,
      shaderMode: settings.shaderMode,
      revealId: settings.revealId,
      themeId: settings.theme.id,
      rig: settings.rig
    };
    sessionStorage.setItem(STORAGE_NAMESPACES.SESSION_PROJECT, JSON.stringify(payload));
  } catch {
    // Ignore quota errors
  }
}

export function loadSessionProject(): PersistedSessionProject | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_NAMESPACES.SESSION_PROJECT);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedSessionProject;
    return parsed?.version === 1 ? parsed : null;
  } catch {
    return null;
  }
}

export function saveCustomThemes(themes: ASCIITheme[]): void {
  try {
    localStorage.setItem(STORAGE_NAMESPACES.CUSTOM_THEMES, JSON.stringify(themes));
  } catch {
    // Ignore storage errors
  }
}

export function loadCustomThemes(): ASCIITheme[] {
  try {
    const raw = localStorage.getItem(STORAGE_NAMESPACES.CUSTOM_THEMES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ASCIITheme[]) : [];
  } catch {
    return [];
  }
}
