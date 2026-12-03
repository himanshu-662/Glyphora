"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck, Lock, Mail, User } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { useAuthStore } from "@/store/authStore";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/studio";

  const { register, loading, error, clearError } = useAuthStore();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const hasMinLen = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasDigit = /[0-9]/.test(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await register(email, password, displayName);
    if (ok) {
      router.push(nextPath.startsWith("/") ? nextPath : "/studio");
    }
  };

  return (
    <div className="min-h-screen bg-[#060709] text-zinc-100 flex flex-col">
      <SiteHeader />
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-2xl border border-zinc-800/90 bg-[#0b0d12] p-7 sm:p-8 shadow-2xl space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-teal-400/10 border border-teal-400/20 text-teal-300 text-xs">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Scrypt + HttpOnly Session</span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">Create your account</h1>
            <p className="text-xs text-zinc-400">
              Save projects, publish to the community gallery, and manage protected gift links.
            </p>
          </div>

          {error && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="displayName" className="block text-xs font-medium text-zinc-300">
                Display Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="displayName"
                  type="text"
                  value={displayName}
                  onChange={(e) => {
                    clearError();
                    setDisplayName(e.target.value);
                  }}
                  placeholder="Aria Vance"
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#07080c] border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-teal-400/60"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-xs font-medium text-zinc-300">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    clearError();
                    setEmail(e.target.value);
                  }}
                  placeholder="you@example.com"
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#07080c] border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-teal-400/60"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-xs font-medium text-zinc-300">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="password"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => {
                    clearError();
                    setPassword(e.target.value);
                  }}
                  placeholder="At least 8 characters"
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#07080c] border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-teal-400/60"
                />
              </div>
              <div className="grid grid-cols-2 gap-1.5 pt-1 text-[11px]">
                <span className={hasMinLen ? "text-teal-300" : "text-zinc-500"}>
                  {hasMinLen ? "✓" : "○"} 8+ characters
                </span>
                <span className={hasUpper ? "text-teal-300" : "text-zinc-500"}>
                  {hasUpper ? "✓" : "○"} Uppercase letter
                </span>
                <span className={hasLower ? "text-teal-300" : "text-zinc-500"}>
                  {hasLower ? "✓" : "○"} Lowercase letter
                </span>
                <span className={hasDigit ? "text-teal-300" : "text-zinc-500"}>
                  {hasDigit ? "✓" : "○"} Number
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-zinc-100 text-zinc-950 text-sm font-semibold hover:bg-white transition-colors disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <div className="pt-2 border-t border-zinc-800/80 text-xs text-zinc-400 flex items-center justify-between">
            <span>Already have an account?</span>
            <Link
              href={`/login?next=${encodeURIComponent(nextPath)}`}
              className="text-teal-300 hover:text-teal-200 font-medium"
            >
              Sign in →
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#060709]" />}>
      <RegisterForm />
    </Suspense>
  );
}
