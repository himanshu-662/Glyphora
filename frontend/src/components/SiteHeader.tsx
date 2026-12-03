"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { GlyphoraLogo } from "./GlyphoraLogo";
import { useAuthStore } from "@/store/authStore";

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, initialized, fetchMe } = useAuthStore();

  useEffect(() => {
    if (!initialized) {
      fetchMe();
    }
  }, [initialized, fetchMe]);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#060709]/85 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link href="/" className="hover:opacity-90 transition-opacity">
          <GlyphoraLogo size={24} />
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm text-zinc-400">
          <Link href="/#samples" className="hover:text-zinc-100 transition-colors">
            Samples
          </Link>
          <Link href="/#engine" className="hover:text-zinc-100 transition-colors">
            Engine
          </Link>
          <Link href="/pricing" className="hover:text-zinc-100 transition-colors">
            Pricing
          </Link>
          <Link href="/about" className="hover:text-zinc-100 transition-colors">
            About
          </Link>
          <Link href="/contact" className="hover:text-zinc-100 transition-colors">
            Contact
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          {user ? (
            <Link
              href="/account"
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900/70 text-xs font-medium text-zinc-200 hover:border-teal-400/50 transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-teal-400" />
              <span className="max-w-[110px] truncate">{user.displayName}</span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="hidden sm:inline-flex px-3 py-2 rounded-lg text-xs font-medium text-zinc-300 hover:text-white transition-colors"
            >
              Sign In
            </Link>
          )}
          <Link
            href="/studio?tab=gift"
            className="hidden sm:inline-flex px-3.5 py-2 rounded-lg border border-zinc-700 text-xs font-medium text-zinc-200 hover:border-zinc-500 hover:bg-zinc-900 transition-colors"
          >
            Send a Gift
          </Link>
          <Link
            href="/studio"
            className="px-3.5 sm:px-4 py-2 rounded-lg bg-zinc-100 text-zinc-950 text-xs font-semibold hover:bg-white transition-colors"
          >
            Open Studio
          </Link>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="md:hidden p-2 rounded-lg border border-zinc-800 bg-zinc-900/70 text-zinc-200 text-xs"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-zinc-800/80 bg-[#08090c] px-4 py-4 space-y-2 text-sm">
          {[
            ["Samples", "/#samples"],
            ["Engine", "/#engine"],
            ["Pricing", "/pricing"],
            ["About", "/about"],
            ["Contact", "/contact"],
            ["Send a Gift", "/studio?tab=gift"],
            user ? ["Account", "/account"] : ["Sign In", "/login"]
          ].map(([label, href]) => (
            <Link
              key={href}
              href={href!}
              onClick={() => setMenuOpen(false)}
              className="block py-2 px-3 rounded-lg text-zinc-300 hover:bg-zinc-900"
            >
              {label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
