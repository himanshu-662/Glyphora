import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Glyphora — Where Characters Become Living Art",
  description:
    "Glyph + Aura. Privacy-first interactive animated ASCII portrait studio with facial rigging, 16 reveals, audio reactivity, and multi-format exports.",
  icons: {
    icon: [
      { url: "/brand/favicon.ico", sizes: "any" },
      { url: "/brand/favicon.svg", type: "image/svg+xml" }
    ],
    apple: "/brand/apple-touch-icon.png"
  },
  manifest: "/brand/site.webmanifest"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="bg-[#060709] text-[#e8ecf1] antialiased">
        {children}
      </body>
    </html>
  );
}
