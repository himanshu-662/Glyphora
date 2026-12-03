"use client";

import { create } from "zustand";
import type { SubscriptionTier, TierEntitlements, UserRole } from "@living-ascii/auth";

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  subscriptionTier: SubscriptionTier;
  entitlements: TierEntitlements;
  createdAt: string;
}

interface AuthStore {
  user: AuthUser | null;
  initialized: boolean;
  loading: boolean;
  error: string | null;

  fetchMe: () => Promise<AuthUser | null>;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, displayName?: string) => Promise<boolean>;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
  setUser: (user: AuthUser | null) => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  initialized: false,
  loading: false,
  error: null,

  setUser: (user) => set({ user }),
  clearError: () => set({ error: null }),

  fetchMe: async () => {
    try {
      const res = await fetch("/api/auth/me", { credentials: "include" });
      if (!res.ok) {
        set({ user: null, initialized: true });
        return null;
      }
      const data = (await res.json()) as { authenticated?: boolean; user?: AuthUser | null };
      if (data.authenticated && data.user) {
        set({ user: data.user, initialized: true });
        return data.user;
      }
      // Attempt silent refresh if access token expired but refresh cookie exists
      const refreshRes = await fetch("/api/auth/refresh", {
        method: "POST",
        credentials: "include"
      });
      if (refreshRes.ok) {
        const refreshData = (await refreshRes.json()) as { user?: AuthUser | null };
        if (refreshData.user) {
          set({ user: refreshData.user, initialized: true });
          return refreshData.user;
        }
      }
      set({ user: null, initialized: true });
      return null;
    } catch {
      set({ user: null, initialized: true });
      return null;
    }
  },

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password })
      });
      const data = (await res.json()) as { user?: AuthUser; error?: string };
      if (!res.ok || !data.user) {
        set({ loading: false, error: data.error || "Sign in failed" });
        return false;
      }
      set({ user: data.user, loading: false, initialized: true, error: null });
      return true;
    } catch {
      set({ loading: false, error: "Network error while signing in" });
      return false;
    }
  },

  register: async (email, password, displayName) => {
    set({ loading: true, error: null });
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password, displayName })
      });
      const data = (await res.json()) as { user?: AuthUser; error?: string };
      if (!res.ok || !data.user) {
        set({ loading: false, error: data.error || "Registration failed" });
        return false;
      }
      set({ user: data.user, loading: false, initialized: true, error: null });
      return true;
    } catch {
      set({ loading: false, error: "Network error while creating account" });
      return false;
    }
  },

  logout: async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    } finally {
      set({ user: null, error: null });
    }
  },

  logoutAll: async () => {
    try {
      await fetch("/api/auth/logout-all", { method: "POST", credentials: "include" });
    } finally {
      set({ user: null, error: null });
    }
  }
}));
