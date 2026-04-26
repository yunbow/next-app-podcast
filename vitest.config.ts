import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

const alias = { "@": path.resolve(__dirname, "./src") };
const setupFiles = ["./src/tests/setup.ts"];

// Vitest replaces (not merges) defaults when `exclude` is supplied,
// so we must explicitly re-add node_modules / build outputs.
const baseExclude = [
  "**/node_modules/**",
  "**/dist/**",
  "**/.next/**",
  "**/.{idea,git,cache,output,temp}/**",
  "**/playwright/**",
  "**/e2e/**",
];

export default defineConfig({
  plugins: [react()],
  resolve: { alias },
  test: {
    projects: [
      {
        resolve: { alias },
        test: {
          name: "node",
          include: ["src/**/*-actions.test.ts", "src/**/*.integration.test.ts"],
          exclude: baseExclude,
          environment: "node",
          setupFiles,
        },
      },
      {
        plugins: [react()],
        resolve: { alias },
        test: {
          name: "jsdom",
          include: ["src/**/*.{test,spec}.{ts,tsx}"],
          exclude: [
            ...baseExclude,
            "**/*-actions.test.ts",
            "**/*.integration.test.ts",
          ],
          environment: "jsdom",
          setupFiles,
        },
      },
    ],
  },
});
