import { defineConfig } from "vitest/config"

export default defineConfig({
  esbuild: { jsx: "automatic" },
  resolve: { alias: { "virtual:pwa-register/react": new URL("./src/tests/pwaStub.js", import.meta.url).pathname } },
  test: {
    environment: "jsdom",
    testTimeout: 30000,
    maxWorkers: 4,
    setupFiles: ["./src/tests/setup.js"],
    include: ["src/**/*.{test,spec}.{js,jsx}"],
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      include: ["src/lib/**", "src/store/reducer.js"],
      thresholds: {
        lines: 85,
        functions: 85,
        branches: 85,
        statements: 85,
      },
    },
  },
})
