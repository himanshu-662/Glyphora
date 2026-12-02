import React from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-[#060709] text-zinc-100 flex flex-col">
      <SiteHeader />
      <main className="flex-1 max-w-3xl mx-auto px-6 py-16 space-y-8">
        <div className="space-y-2">
          <p className="text-xs font-mono-studio uppercase tracking-widest text-teal-400">Legal</p>
          <h1 className="text-3xl font-semibold tracking-tight">Terms of Service</h1>
          <p className="text-xs font-mono-studio text-zinc-500">Last updated: December 3, 2026</p>
        </div>

        <div className="space-y-6 text-sm text-zinc-400 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-semibold text-zinc-100">1. Acceptance of Terms</h2>
            <p>
              By accessing or using Glyphora, you agree to these Terms of Service. If you do not agree, do not use the service.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-zinc-100">2. Your Content &amp; Rights</h2>
            <p>
              You retain full ownership of all photographs, videos, audio, and exported ASCII artwork you create. You confirm that you hold the necessary rights or permissions for any media you process or share.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-zinc-100">3. Acceptable Use</h2>
            <p>
              You may not use Glyphora or shared Gift Links to distribute unlawful, harassing, infringing, or malicious content, or to attempt unauthorized access to service infrastructure.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-zinc-100">4. Paid Plans &amp; Cancellations</h2>
            <p>
              Paid subscriptions unlock additional export formats and commercial usage rights. You may cancel at any time, and access continues through the end of the active billing period.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-zinc-100">5. Disclaimer</h2>
            <p>
              The service is provided &ldquo;as is&rdquo; without warranties of uninterrupted availability. Browser capabilities such as WebGPU and MediaRecorder codecs vary by device and operating system.
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
