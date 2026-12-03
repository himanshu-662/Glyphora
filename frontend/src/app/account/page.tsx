"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Shield, KeyRound, LogOut, Trash2, CheckCircle2 } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { useAuthStore } from "@/store/authStore";

interface SessionInfo {
  id: string;
  userAgent?: string;
  ipAddress?: string;
  createdAt: string;
  lastUsedAt: string;
  expiresAt: string;
  current: boolean;
}

export default function AccountPage() {
  const router = useRouter();
  const { user, initialized, fetchMe, logout, logoutAll, setUser } = useAuthStore();
  const [sessions, setSessions] = useState<SessionInfo[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!initialized) {
      fetchMe();
    }
  }, [initialized, fetchMe]);

  useEffect(() => {
    if (initialized && !user) {
      router.push("/login?next=/account");
    }
  }, [initialized, user, router]);

  const loadSessions = async () => {
    const res = await fetch("/api/auth/sessions", { credentials: "include" });
    if (res.ok) {
      const data = (await res.json()) as { sessions: SessionInfo[] };
      setSessions(data.sessions || []);
    }
  };

  useEffect(() => {
    if (user) {
      loadSessions();
    }
  }, [user]);

  const revokeSession = async (sessionId: string) => {
    const res = await fetch(`/api/auth/sessions?sessionId=${encodeURIComponent(sessionId)}`, {
      method: "DELETE",
      credentials: "include"
    });
    if (res.ok) {
      setStatusMsg("Session revoked");
      loadSessions();
    }
  };

  const switchPlan = async (tier: "free" | "pro" | "studio") => {
    const res = await fetch("/api/billing/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ tier })
    });
    if (res.ok) {
      const data = (await res.json()) as { user?: typeof user; tier?: string };
      if (data.user) setUser(data.user);
      setStatusMsg(`Plan updated to ${tier.toUpperCase()}`);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#060709] text-zinc-100 flex flex-col">
        <SiteHeader />
        <main className="flex-1 flex items-center justify-center text-sm text-zinc-400">
          Checking session...
        </main>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#060709] text-zinc-100 flex flex-col">
      <SiteHeader />
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-12 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-teal-400">Account & Security</p>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight mt-1">
              {user.displayName}
            </h1>
            <p className="text-sm text-zinc-400">{user.email}</p>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="px-3 py-1 rounded-full text-xs border border-teal-400/30 bg-teal-400/10 text-teal-300 uppercase font-medium">
              Role: {user.role}
            </span>
            <span className="px-3 py-1 rounded-full text-xs border border-zinc-700 bg-zinc-900 text-zinc-200 uppercase font-medium">
              Plan: {user.subscriptionTier}
            </span>
          </div>
        </div>

        {statusMsg && (
          <div className="rounded-lg border border-teal-400/30 bg-teal-400/10 px-4 py-2.5 text-xs text-teal-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{statusMsg}</span>
          </div>
        )}

        <section className="rounded-xl border border-zinc-800 bg-[#0b0d12] p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-zinc-200">
            <Shield className="w-4 h-4 text-teal-400" />
            <span>Plan & Entitlements</span>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            {(
              [
                ["free", "Free", "₹0 · Local Studio"],
                ["pro", "Pro", "₹299/mo · 4K + SVG + Gifts"],
                ["studio", "Studio", "₹799/mo · Commercial"]
              ] as const
            ).map(([id, title, subtitle]) => (
              <button
                key={id}
                onClick={() => switchPlan(id)}
                className={`p-4 rounded-lg border text-left transition-colors ${
                  user.subscriptionTier === id
                    ? "border-teal-400/60 bg-teal-400/10"
                    : "border-zinc-800 bg-zinc-900/50 hover:border-zinc-700"
                }`}
              >
                <div className="text-sm font-semibold">{title}</div>
                <div className="text-xs text-zinc-400 mt-0.5">{subtitle}</div>
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-zinc-800 bg-[#0b0d12] p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm font-medium text-zinc-200">
              <KeyRound className="w-4 h-4 text-teal-400" />
              <span>Active Sessions ({sessions.length})</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={async () => {
                  await logout();
                  router.push("/");
                }}
                className="px-3 py-1.5 rounded-lg border border-zinc-700 text-xs text-zinc-200 hover:bg-zinc-900 inline-flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
              <button
                onClick={async () => {
                  await logoutAll();
                  router.push("/login");
                }}
                className="px-3 py-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 text-xs text-rose-200 hover:bg-rose-500/20"
              >
                Revoke All Sessions
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            {sessions.map((s) => (
              <div
                key={s.id}
                className="p-3.5 rounded-lg border border-zinc-800/80 bg-[#07080c] flex items-center justify-between gap-4 text-xs"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="font-medium text-zinc-200 truncate">
                    {s.userAgent || "Browser / API Session"}{" "}
                    {s.current && (
                      <span className="ml-1.5 px-1.5 py-0.5 rounded bg-teal-400/15 text-teal-300 text-[10px]">
                        Current
                      </span>
                    )}
                  </div>
                  <div className="text-zinc-500">
                    IP: {s.ipAddress || "unknown"} · Last active:{" "}
                    {new Date(s.lastUsedAt).toLocaleString()}
                  </div>
                </div>
                {!s.current && (
                  <button
                    onClick={() => revokeSession(s.id)}
                    aria-label="Revoke session"
                    className="p-2 rounded-lg border border-zinc-800 text-zinc-400 hover:text-rose-300 hover:border-rose-500/40"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
