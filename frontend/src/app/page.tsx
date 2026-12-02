import React from "react";
import Link from "next/link";
import { HeroPreview } from "@/components/HeroPreview";
import { CompareSlider } from "@/components/CompareSlider";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { BUILTIN_SAMPLES } from "@/lib/samples";

const PIPELINE = [
  {
    step: "01",
    title: "Ingest Locally",
    desc: "Images, GIFs, MP4/WebM video, or live camera feeds decode directly in-browser via OffscreenCanvas and MediaDevices."
  },
  {
    step: "02",
    title: "Map & Sharpen",
    desc: "Rec. 709 luminance, 3x3 Sobel edge detection, and 4-neighbor unsharp-mask sharpening preserve fine facial detail."
  },
  {
    step: "03",
    title: "Rig & Animate",
    desc: "Normalized eye, face, and hair regions drive curved blinking, cursor gaze tracking, chest breathing, and 16 reveals."
  },
  {
    step: "04",
    title: "Export & Share",
    desc: "Download 1x–4x PNGs, vector SVGs, offline HTML pages, recorded video clips, or password-protected Gift Links."
  }
];

const EXPORTS = [
  { format: "PNG 1x / 2x / 4x", detail: "High-DPI raster snapshots with optional alpha transparency" },
  { format: "Vector SVG", detail: "Scalable XML glyph output preserving theme colors and positioning" },
  { format: "Plain .TXT / .ASC", detail: "Clean monospaced ASCII & Unicode text ready for terminals" },
  { format: "Standalone HTML", detail: "Self-contained single-file experience that runs offline" },
  { format: "WebM / MP4 Video", detail: "Hardware-detected MediaRecorder capture at 30 FPS" },
  { format: "Sandboxed iframe", detail: "Drop-in embed snippet for portfolios, docs, and Notion" }
];

const FAQS = [
  {
    q: "Are my photos uploaded to a server?",
    a: "No. All image, video, webcam, and audio processing runs locally inside your browser. Media is only stored if you explicitly generate a shareable Gift Link."
  },
  {
    q: "What makes Glyphora different from static ASCII converters?",
    a: "Glyphora builds a live animated portrait rig—supporting curved eyelid blinking, cursor eye-tracking, hair wind, 16 reveal animations, and Web Audio reactivity at 60 FPS."
  },
  {
    q: "Can I render portraits using custom words or poems?",
    a: "Yes. In the Studio Render tab, select Words & Phrases (Text Flow) to weave any sentence or poem across the portrait."
  },
  {
    q: "Do recipients need an account to open a Gift Link?",
    a: "No. Shared Gift Links open directly in any modern browser, with optional password protection and expiration."
  }
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#060709] text-zinc-100 flex flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="max-w-6xl mx-auto px-6 pt-14 pb-20 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-7">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md border border-zinc-800 bg-zinc-900/70 text-zinc-300 text-xs font-mono-studio">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
              GLYPHORA · GLYPH + AURA
            </div>

            <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.06] text-zinc-50">
              Where characters become living art.
            </h1>

            <p className="text-zinc-400 text-base sm:text-lg leading-relaxed max-w-lg">
              Drop a photo, video, or webcam feed. Glyphora maps light and edges into crisp type that blinks, tracks your cursor, and reacts to sound—locally in your browser.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/studio"
                className="px-5 py-3 rounded-lg bg-zinc-100 text-zinc-950 font-semibold text-sm hover:bg-white transition-colors"
              >
                Open Studio Workspace
              </Link>
              <Link
                href="/studio?tab=gift"
                className="px-5 py-3 rounded-lg border border-zinc-700 bg-zinc-900/50 text-zinc-200 font-medium text-sm hover:border-zinc-500 hover:bg-zinc-900 transition-colors"
              >
                Create a Gift Link
              </Link>
            </div>

            <dl className="grid grid-cols-3 gap-4 pt-6 border-t border-zinc-800/80 text-xs">
              <div>
                <dt className="text-zinc-500 font-mono-studio">ENGINE</dt>
                <dd className="text-zinc-200 font-semibold mt-1">WebGPU / WebGL2</dd>
              </div>
              <div>
                <dt className="text-zinc-500 font-mono-studio">REVEALS</dt>
                <dd className="text-zinc-200 font-semibold mt-1">16 built-in</dd>
              </div>
              <div>
                <dt className="text-zinc-500 font-mono-studio">PRIVACY</dt>
                <dd className="text-zinc-200 font-semibold mt-1">On-device first</dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-6">
            <HeroPreview />
          </div>
        </section>

        {/* Interactive Before / After Comparison */}
        <section className="border-t border-zinc-800/80 bg-[#08090c]">
          <div className="max-w-6xl mx-auto px-6 py-20 space-y-8">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <p className="text-xs font-mono-studio uppercase tracking-widest text-teal-400">
                Precision Mapping
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                Drag to compare source vs. live ASCII
              </h2>
              <p className="text-sm text-zinc-400">
                Edge-aware character selection and local unsharp masking keep eyes, hair strands, and fabric detail sharp.
              </p>
            </div>
            <CompareSlider />
          </div>
        </section>

        {/* 4-Stage Pipeline */}
        <section id="engine" className="border-t border-zinc-800/80">
          <div className="max-w-6xl mx-auto px-6 py-20">
            <div className="mb-10 max-w-xl">
              <p className="text-xs font-mono-studio uppercase tracking-widest text-teal-400 mb-2">
                Architecture
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                From raw pixels to a living rig in four steps
              </h2>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-800/80 border border-zinc-800/80 rounded-xl overflow-hidden">
              {PIPELINE.map((item) => (
                <div key={item.step} className="bg-[#060709] p-6 space-y-3">
                  <div className="text-xs font-mono-studio text-teal-400">{item.step}</div>
                  <h3 className="font-medium text-base text-zinc-100">{item.title}</h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Default Samples */}
        <section id="samples" className="border-t border-zinc-800/80 bg-[#08090c]">
          <div className="max-w-6xl mx-auto px-6 py-20">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-mono-studio uppercase tracking-widest text-teal-400 mb-2">
                  Samples
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                  Pre-calibrated starting portraits
                </h2>
              </div>
              <p className="text-sm text-zinc-400 max-w-md">
                Launch any sample straight into the workspace, or drop your own photo, GIF, or video onto the canvas.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {BUILTIN_SAMPLES.map((sample) => (
                <Link
                  key={sample.id}
                  href={`/studio?sample=${sample.id}`}
                  className="group rounded-xl border border-zinc-800 bg-[#0b0d12] overflow-hidden hover:border-zinc-600 transition-colors flex flex-col"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-zinc-900">
                    <img
                      src={sample.url}
                      alt={sample.name}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-500"
                    />
                  </div>
                  <div className="p-5 flex items-center justify-between border-t border-zinc-800/70">
                    <div>
                      <h3 className="font-medium text-sm text-zinc-100 group-hover:text-teal-300 transition-colors">
                        {sample.name}
                      </h3>
                      <p className="text-xs text-zinc-500 mt-0.5">{sample.subtitle}</p>
                    </div>
                    <span className="text-xs font-mono-studio text-zinc-400 group-hover:text-zinc-100">
                      Open →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Export Ecosystem */}
        <section className="border-t border-zinc-800/80">
          <div className="max-w-6xl mx-auto px-6 py-20">
            <div className="mb-10 max-w-xl">
              <p className="text-xs font-mono-studio uppercase tracking-widest text-teal-400 mb-2">
                Exports
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                Take your portrait anywhere
              </h2>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {EXPORTS.map((ex) => (
                <div key={ex.format} className="p-5 rounded-xl border border-zinc-800/90 bg-[#08090c] space-y-1.5">
                  <div className="font-mono-studio text-xs font-semibold text-zinc-100">{ex.format}</div>
                  <p className="text-xs text-zinc-400 leading-relaxed">{ex.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Gift Studio CTA */}
        <section className="border-t border-zinc-800/80 bg-[#08090c]">
          <div className="max-w-6xl mx-auto px-6 py-16">
            <div className="rounded-2xl border border-zinc-800 bg-[#0b0d12] p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
              <div className="space-y-3 max-w-xl">
                <p className="text-xs font-mono-studio uppercase tracking-widest text-teal-400">
                  Gift Studio
                </p>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                  Share a portrait with a personal note
                </h2>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Pair a portrait with Rose Bloom or Heartbeat Starlight, add a dedication and optional password, and send a private link anyone can open without an account.
                </p>
              </div>
              <Link
                href="/studio?tab=gift"
                className="shrink-0 px-5 py-3 rounded-lg bg-zinc-100 text-zinc-950 font-semibold text-sm hover:bg-white transition-colors"
              >
                Create Gift Link
              </Link>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="border-t border-zinc-800/80">
          <div className="max-w-4xl mx-auto px-6 py-20 space-y-8">
            <div>
              <p className="text-xs font-mono-studio uppercase tracking-widest text-teal-400 mb-2">
                FAQ
              </p>
              <h2 className="text-2xl font-semibold tracking-tight">Common questions</h2>
            </div>

            <div className="divide-y divide-zinc-800/80 border-y border-zinc-800/80">
              {FAQS.map((item) => (
                <div key={item.q} className="py-5 space-y-1.5">
                  <h3 className="text-sm font-medium text-zinc-100">{item.q}</h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
