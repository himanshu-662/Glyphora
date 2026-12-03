import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    environment: "node"
  },
  resolve: {
    alias: {
      "@living-ascii/shared-types": path.resolve(__dirname, "packages/shared-types/src/index.ts"),
      "@living-ascii/ascii-engine": path.resolve(__dirname, "packages/ascii-engine/src/index.ts"),
      "@living-ascii/facial-rig": path.resolve(__dirname, "packages/facial-rig/src/index.ts"),
      "@living-ascii/animation-engine": path.resolve(__dirname, "packages/animation-engine/src/index.ts"),
      "@living-ascii/export-engine": path.resolve(__dirname, "packages/export-engine/src/index.ts"),
      "@living-ascii/auth": path.resolve(__dirname, "packages/auth/src/index.ts")
    }
  }
});
