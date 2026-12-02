"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";

interface GiftData {
  id: string;
  recipientName: string;
  senderName: string;
  dedication: string;
  revealId: string;
  themeId: string;
  snapshotSvg?: string;
}

export default function GiftRecipientPage() {
  const params = useParams<{ token: string }>();
  const [gift, setGift] = useState<GiftData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [needsPassword, setNeedsPassword] = useState(false);
  const [password, setPassword] = useState("");

  const fetchGift = async (pwd?: string) => {
    setError(null);
    const res = await fetch(`/api/shares/${params.token}`, {
      headers: pwd ? { "x-gift-password": pwd } : {}
    });
    if (res.status === 401) {
      setNeedsPassword(true);
      if (pwd) setError("Incorrect password");
      return;
    }
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      setError(d.error || "Gift not found");
      return;
    }
    const data = await res.json();
    setNeedsPassword(false);
    setGift(data.gift);
  };

  useEffect(() => {
    fetchGift();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.token]);

  if (needsPassword) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#090408] text-pink-100 p-6">
        <div className="max-w-sm w-full p-6 rounded-2xl border border-pink-400/30 bg-zinc-950/80 space-y-4">
          <h1 className="text-lg font-bold">Private ASCII Gift</h1>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter gift password"
            className="w-full p-2.5 rounded-lg bg-zinc-900 border border-white/15 text-sm"
          />
          {error && <p className="text-xs text-red-400">{error}</p>}
          <button
            onClick={() => fetchGift(password)}
            className="w-full py-2.5 rounded-lg bg-pink-500/25 border border-pink-400/50 text-pink-100 text-sm"
          >
            Unlock Gift
          </button>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#050608] text-zinc-300 p-6">
        <p className="text-sm">{error}</p>
      </main>
    );
  }

  if (!gift) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#050608] text-zinc-400">
        <p className="text-xs tracking-widest">UNWRAPPING YOUR GIFT...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-[#090408] text-pink-100 p-6 gap-6">
      <div className="text-xs uppercase tracking-[0.2em] text-pink-300/80">
        For {gift.recipientName}
      </div>
      {gift.snapshotSvg && (
        <div
          className="max-w-[85vw] max-h-[65vh] overflow-hidden rounded-2xl border border-pink-400/20 p-4 bg-black/50 shadow-2xl"
          dangerouslySetInnerHTML={{ __html: gift.snapshotSvg }}
        />
      )}
      <blockquote className="max-w-lg text-center text-sm leading-relaxed text-pink-100/90 italic">
        &ldquo;{gift.dedication}&rdquo;
      </blockquote>
      <div className="text-xs text-pink-300/70">— {gift.senderName}</div>
    </main>
  );
}
