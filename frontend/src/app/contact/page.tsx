"use client";

import React, { useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("General Support");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#060709] text-zinc-100 flex flex-col">
      <SiteHeader />
      <main className="flex-1 max-w-2xl mx-auto w-full px-6 py-16 space-y-8">
        <div className="space-y-2">
          <p className="text-xs font-mono-studio uppercase tracking-widest text-teal-400">Contact</p>
          <h1 className="text-3xl font-semibold tracking-tight">Get in touch</h1>
          <p className="text-sm text-zinc-400">
            Questions about exports, licensing, privacy, or bug reports? Send a note below.
          </p>
        </div>

        {submitted ? (
          <div className="p-6 rounded-xl border border-teal-400/40 bg-teal-400/10 space-y-2">
            <h2 className="text-base font-semibold text-teal-300">Message recorded</h2>
            <p className="text-sm text-zinc-300">
              Thanks, {name || "friend"}. We received your inquiry regarding {topic} and will follow up at {email}.
            </p>
            <button
              onClick={() => {
                setSubmitted(false);
                setMessage("");
              }}
              className="mt-2 px-4 py-2 rounded-lg border border-zinc-700 text-xs hover:bg-zinc-900"
            >
              Send another message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 p-6 rounded-xl border border-zinc-800 bg-[#0b0d12]">
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5 text-xs">
                <span className="text-zinc-400">Name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full p-2.5 rounded-lg bg-zinc-900 border border-zinc-700 text-sm focus:border-teal-400 outline-none"
                />
              </label>
              <label className="block space-y-1.5 text-xs">
                <span className="text-zinc-400">Email *</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full p-2.5 rounded-lg bg-zinc-900 border border-zinc-700 text-sm focus:border-teal-400 outline-none"
                />
              </label>
            </div>

            <label className="block space-y-1.5 text-xs">
              <span className="text-zinc-400">Topic</span>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full p-2.5 rounded-lg bg-zinc-900 border border-zinc-700 text-sm focus:border-teal-400 outline-none"
              >
                <option>General Support</option>
                <option>Billing &amp; Plans</option>
                <option>Privacy &amp; Security</option>
                <option>Commercial Licensing</option>
              </select>
            </label>

            <label className="block space-y-1.5 text-xs">
              <span className="text-zinc-400">Message *</span>
              <textarea
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us how we can help..."
                className="w-full p-2.5 rounded-lg bg-zinc-900 border border-zinc-700 text-sm focus:border-teal-400 outline-none"
              />
            </label>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-zinc-100 text-zinc-950 font-semibold text-sm hover:bg-white transition-colors"
            >
              Send Message
            </button>
          </form>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
