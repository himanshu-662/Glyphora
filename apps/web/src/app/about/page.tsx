import React from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#060709] text-zinc-100 flex flex-col">
      <SiteHeader />
      <main className="flex-1 max-w-3xl mx-auto px-6 py-16 space-y-10">
        <div className="space-y-3">
          <p className="text-xs font-mono-studio uppercase tracking-widest text-teal-400">About</p>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            About Glyphora
          </h1>
          <p className="text-zinc-400 text-base leading-relaxed">
            Glyphora (Glyph + Aura) is a browser-based creative studio where characters become living art—turning photographs, videos, GIFs, and live camera feeds into responsive type portraits.
          </p>
        </div>

        <section className="space-y-3 border-t border-zinc-800/80 pt-8">
          <h2 className="text-lg font-semibold">Why we built it</h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Most ASCII generators output a flat grid of text from a single brightness threshold. Glyphora treats type as a live rendering surface: combining Rec. 709 luminance, 3x3 Sobel edge detection, 4-neighbor unsharp-mask sharpening, and localized facial rigging so portraits blink, breathe, and respond to movement at 60 FPS.
          </p>
        </section>

        <section className="space-y-3 border-t border-zinc-800/80 pt-8">
          <h2 className="text-lg font-semibold">Local-first by default</h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Your images, videos, webcam streams, and microphone audio are processed directly inside your browser. Nothing is uploaded to our servers unless you explicitly generate a shareable Gift Link or save a cloud project.
          </p>
        </section>

        <div className="pt-4">
          <Link
            href="/studio"
            className="inline-flex px-5 py-2.5 rounded-lg bg-zinc-100 text-zinc-950 text-sm font-semibold hover:bg-white transition-colors"
          >
            Open the Studio
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
