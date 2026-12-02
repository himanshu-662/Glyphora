import React from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function CookiesPolicyPage() {
  return (
    <div className="min-h-screen bg-[#060709] text-zinc-100 flex flex-col">
      <SiteHeader />
      <main className="flex-1 max-w-3xl mx-auto px-6 py-16 space-y-8">
        <div className="space-y-2">
          <p className="text-xs font-mono-studio uppercase tracking-widest text-teal-400">Legal</p>
          <h1 className="text-3xl font-semibold tracking-tight">Cookie &amp; Local Storage Policy</h1>
          <p className="text-xs font-mono-studio text-zinc-500">Last updated: December 3, 2026</p>
        </div>

        <div className="space-y-6 text-sm text-zinc-400 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-semibold text-zinc-100">1. Zero Advertising Trackers</h2>
            <p>
              Glyphora does not use third-party advertising cookies, cross-site behavioral tracking, or fingerprinting scripts.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-zinc-100">2. Browser Storage We Use</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong className="text-zinc-200">sessionStorage:</strong> Stores active workspace settings, calibration coordinates, and full-screen state for the current tab session.
              </li>
              <li>
                <strong className="text-zinc-200">IndexedDB:</strong> Temporarily stores uploaded image blobs locally so your portrait persists across tab reloads.
              </li>
              <li>
                <strong className="text-zinc-200">localStorage:</strong> Saves custom color palettes you explicitly create.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-zinc-100">3. Managing Storage</h2>
            <p>
              You can clear your active session media at any time via the Reset Session button in the Studio Assets dock or through your browser&apos;s site data settings.
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
