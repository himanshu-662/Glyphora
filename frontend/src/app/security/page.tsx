import React from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function SecurityPage() {
  return (
    <div className="min-h-screen bg-[#060709] text-zinc-100 flex flex-col">
      <SiteHeader />
      <main className="flex-1 max-w-3xl mx-auto px-6 py-16 space-y-8">
        <div className="space-y-2">
          <p className="text-xs font-mono-studio uppercase tracking-widest text-teal-400">Trust</p>
          <h1 className="text-3xl font-semibold tracking-tight">Security &amp; Trust</h1>
          <p className="text-sm text-zinc-400 leading-relaxed">
            How Glyphora protects your media, exports, and shared links.
          </p>
        </div>

        <div className="space-y-6 text-sm text-zinc-400 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-semibold text-zinc-100">Client-Side Isolation</h2>
            <p>
              All image, video, and audio processing executes in-browser using standard Web APIs. Raw photographs are never transmitted to backend servers during local editing.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-zinc-100">Sanitized Exports &amp; Sandboxed Embeds</h2>
            <p>
              SVG and standalone HTML exports escape all user-provided text, titles, and dedications to prevent XSS injection. Generated iframe embeds include strict sandbox attributes.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-zinc-100">Cryptographic Share Tokens</h2>
            <p>
              Private Gift Links use high-entropy random tokens stored as SHA-256 hashes, with optional password hashing and expiration timestamps.
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
