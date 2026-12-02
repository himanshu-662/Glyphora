import React from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#060709] text-zinc-100 flex flex-col">
      <SiteHeader />
      <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-16 space-y-14">
        <div className="space-y-3 max-w-xl">
          <p className="text-xs font-mono-studio uppercase tracking-widest text-teal-400">Pricing</p>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            Simple plans, local studio free
          </h1>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Core ASCII conversion, webcam, and all 16 reveal animations run locally in your browser at no cost. Paid plans support high-resolution exports, cloud share links, and commercial embeds.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="p-7 rounded-xl border border-zinc-800 bg-[#0b0d12] flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <div className="text-sm font-medium text-zinc-300">Free — Local Studio</div>
              <div className="text-3xl font-semibold">₹0</div>
              <ul className="text-sm text-zinc-400 space-y-2.5 pt-2">
                <li>Unlimited local image &amp; webcam conversions</li>
                <li>All 16 reveal animations &amp; 6 themes</li>
                <li>Standard PNG &amp; .txt / .asc exports</li>
                <li>Local session persistence</li>
              </ul>
            </div>
            <Link href="/studio" className="py-2.5 rounded-lg border border-zinc-700 text-center text-sm font-medium hover:bg-zinc-900">
              Open Free Studio
            </Link>
          </div>

          <div className="p-7 rounded-xl border border-teal-400/50 bg-[#0d1316] flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <div className="text-sm font-medium text-teal-300">Pro — Creator Studio</div>
              <div className="text-3xl font-semibold">
                ₹299 <span className="text-sm font-normal text-zinc-400">/ month</span>
              </div>
              <ul className="text-sm text-zinc-300 space-y-2.5 pt-2">
                <li>2x &amp; 4x transparent PNG exports</li>
                <li>Lossless vector SVG &amp; standalone HTML</li>
                <li>WebM / MP4 video recording</li>
                <li>Password-protected Gift Links &amp; custom palettes</li>
              </ul>
            </div>
            <Link href="/studio" className="py-2.5 rounded-lg bg-zinc-100 text-zinc-950 text-center text-sm font-semibold hover:bg-white">
              Launch Creator Studio
            </Link>
          </div>

          <div className="p-7 rounded-xl border border-zinc-800 bg-[#0b0d12] flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <div className="text-sm font-medium text-zinc-300">Studio — Commercial</div>
              <div className="text-3xl font-semibold">
                ₹799 <span className="text-sm font-normal text-zinc-400">/ month</span>
              </div>
              <ul className="text-sm text-zinc-400 space-y-2.5 pt-2">
                <li>Everything in Pro</li>
                <li>Commercial usage rights</li>
                <li>Custom iframe &amp; script embed widgets</li>
                <li>Priority support</li>
              </ul>
            </div>
            <Link href="/contact" className="py-2.5 rounded-lg border border-zinc-700 text-center text-sm font-medium hover:bg-zinc-900">
              Contact Sales
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
