import React from "react";
import Link from "next/link";
import { GlyphoraLogo } from "./GlyphoraLogo";

export function SiteFooter() {
  return (
    <footer className="border-t border-zinc-800/80 bg-[#050608] text-zinc-400">
      <div className="max-w-6xl mx-auto px-6 py-14 grid grid-cols-2 md:grid-cols-4 gap-10 text-sm">
        <div className="col-span-2 md:col-span-1 space-y-3">
          <Link href="/" className="inline-block hover:opacity-90 transition-opacity">
            <GlyphoraLogo size={20} />
          </Link>
          <p className="text-xs leading-relaxed text-zinc-500">
            Glyph + Aura. A browser-native studio where characters become living art. Your media stays on your device unless you share a link.
          </p>
        </div>

        <div className="space-y-2.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-zinc-200">Product</div>
          <ul className="space-y-2 text-xs">
            <li><Link href="/studio" className="hover:text-zinc-100 transition-colors">Studio Workspace</Link></li>
            <li><Link href="/#samples" className="hover:text-zinc-100 transition-colors">Default Samples</Link></li>
            <li><Link href="/studio?tab=gift" className="hover:text-zinc-100 transition-colors">Gift Links</Link></li>
            <li><Link href="/pricing" className="hover:text-zinc-100 transition-colors">Pricing</Link></li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-zinc-200">Company</div>
          <ul className="space-y-2 text-xs">
            <li><Link href="/about" className="hover:text-zinc-100 transition-colors">About</Link></li>
            <li><Link href="/contact" className="hover:text-zinc-100 transition-colors">Contact</Link></li>
            <li><Link href="/security" className="hover:text-zinc-100 transition-colors">Security</Link></li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-zinc-200">Legal</div>
          <ul className="space-y-2 text-xs">
            <li><Link href="/privacy" className="hover:text-zinc-100 transition-colors">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-zinc-100 transition-colors">Terms of Service</Link></li>
            <li><Link href="/cookies" className="hover:text-zinc-100 transition-colors">Cookie &amp; Storage Policy</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-zinc-900 py-6 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
          <span>© {new Date().getFullYear()} Glyphora.</span>
          <span className="font-mono-studio">Local-first processing · Zero ad trackers</span>
        </div>
      </div>
    </footer>
  );
}
