import { defineConfig } from "vitest/config";
import path from "node:path";

process.env.TZ = "Europe/Bucharest";

export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(__dirname, ".") },
  },
  test: {
    environment: "node",
    env: {
      TZ: "Europe/Bucharest",
    },
    include: ["**/*.test.ts"],
    exclude: ["node_modules/**", ".next/**"],
  },
});