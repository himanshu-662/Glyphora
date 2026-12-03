import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@living-ascii/shared-types",
    "@living-ascii/ascii-engine",
    "@living-ascii/graphics-core",
    "@living-ascii/facial-rig",
    "@living-ascii/animation-engine",
    "@living-ascii/audio-engine",
    "@living-ascii/export-engine",
    "@living-ascii/storage",
    "@living-ascii/auth"
  ]
};

export default nextConfig;
