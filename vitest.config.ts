import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

const alias = { "@": path.resolve(__dirname, "./src") };
const setupFiles = ["./src/tests/setup.ts"];

export default defineConfig({
  plugins: [react()],
  resolve: { alias },
  test: {
    projects: [
      {
        resolve: { alias },
        test: {
          name: "node",
          include: ["**/*-actions.test.ts", "**/*.integration.test.ts"],
          environment: "node",
          setupFiles,
        },
      },
      {
        plugins: [react()],
        resolve: { alias },
        test: {
          name: "jsdom",
          exclude: ["**/*-actions.test.ts", "**/*.integration.test.ts"],
          environment: "jsdom",
          setupFiles,
        },
      },
    ],
  },
});
