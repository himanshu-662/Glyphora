import React from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#060709] text-zinc-100 flex flex-col">
      <SiteHeader />
      <main className="flex-1 max-w-3xl mx-auto px-6 py-16 space-y-8">
        <div className="space-y-2">
          <p className="text-xs font-mono-studio uppercase tracking-widest text-teal-400">Legal</p>
          <h1 className="text-3xl font-semibold tracking-tight">Privacy Policy</h1>
          <p className="text-xs font-mono-studio text-zinc-500">Last updated: December 3, 2026</p>
        </div>

        <div className="space-y-6 text-sm text-zinc-400 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-semibold text-zinc-100">1. Local-First Media Processing</h2>
            <p>
              Images, videos, GIFs, webcam streams, and microphone audio opened in the Studio are processed locally inside your web browser. We do not automatically upload your media to our servers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-zinc-100">2. Camera &amp; Microphone Permissions</h2>
            <p>
              Webcam and microphone access are disabled by default and requested only when you explicitly click the corresponding control. No background recording takes place.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-zinc-100">3. Temporary Browser Storage</h2>
            <p>
              Uploaded session assets may be stored locally in your browser&apos;s IndexedDB and sessionStorage so your work survives page reloads. You can clear this data at any time using the Reset Session button.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-zinc-100">4. Shared Gift Links &amp; Cloud Projects</h2>
            <p>
              When you explicitly create a shareable Gift Link or save a project to the cloud, only the rendered SVG/configuration, dedication text, and optional expiration/password hash are stored so recipients can view the link. You may revoke or delete shared links at any time.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-zinc-100">5. Biometric Data</h2>
            <p>
              Facial landmark coordinates and calibration ellipses are used solely to animate eye blinking, gaze tracking, and hair motion on your canvas. We do not perform facial recognition or identity profiling.
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
